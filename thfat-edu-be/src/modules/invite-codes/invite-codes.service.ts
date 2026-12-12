import { and, desc, eq, gt, isNotNull, isNull, lte, type SQL, sql } from "drizzle-orm";

import { createOrReplaceFirebaseUser, deleteFirebaseUser } from "../../config/firebase";
import { createModuleLogger, setRequestUserId } from "../../config/logger";
import { type Database, db } from "../../db";
import { runBatch } from "../../db/batch";
import {
  classEnrollments,
  classes,
  inviteCodes,
  sessions,
  studentProfiles,
  type TClass,
  type TInviteCode,
  type TUser,
  users,
} from "../../db/schema";
import { AppError, BadRequestError, NotFoundError } from "../../middlewares/error-handler";
import { SESSION_COOKIE_MAX_AGE } from "../auth/auth.cookie";
import { generateSessionToken, hashSessionToken } from "../auth/auth.service";
import { queueWelcomeEmail } from "../mail";
import { issueStudentCode } from "../users/student-code";
import {
  DEFAULT_EXPIRES_IN_DAYS,
  type TCreateInviteCodesBody,
  type TInviteCodeResponse,
  type TInviteCodeStatus,
  type TListInviteCodesQuery,
  type TPaginatedInviteCodesResponse,
  type TRegisterBody,
} from "./invite-codes.model";

const inviteLogger = createModuleLogger("invite-codes");

const INVALID_CODE_MESSAGE = "Mã mời không hợp lệ.";
const CODE_LENGTH = 10;
// 32 ký tự (256 chia hết cho 32 nên không lệch xác suất), bỏ các ký tự dễ nhầm: 0/O, 1/I/L.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const DAY_MS = 24 * 60 * 60 * 1000;

export type TClientInfo = {
  userAgent?: string;
  ipAddress?: string;
};

export type TRegisterOptions = {
  data: TRegisterBody;
  clientInfo: TClientInfo;
};

export type TCreateInviteCodesOptions = {
  data: TCreateInviteCodesBody;
  createdById: string;
};

export type TInviteCodeRow = {
  inviteCode: TInviteCode;
  usedByEmail: string | null;
  usedByName: string | null;
  classCode: string | null;
};

export function generateInviteCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));

  return Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join("");
}

export function normalizeInviteCode(code: string): string {
  return code.trim().toUpperCase();
}

export function resolveInviteCodeStatus(
  inviteCode: Pick<TInviteCode, "usedAt" | "revokedAt" | "expiresAt">,
  now: Date = new Date(),
): TInviteCodeStatus {
  if (inviteCode.usedAt) return "used";
  if (inviteCode.revokedAt) return "revoked";
  if (inviteCode.expiresAt <= now) return "expired";

  return "active";
}

function formatInviteCode({
  inviteCode,
  usedByEmail,
  usedByName,
  classCode,
}: TInviteCodeRow): TInviteCodeResponse {
  return {
    id: inviteCode.id,
    code: inviteCode.code,
    note: inviteCode.note,
    status: resolveInviteCodeStatus(inviteCode),
    expiresAt: inviteCode.expiresAt.toISOString(),
    revokedAt: inviteCode.revokedAt?.toISOString() ?? null,
    usedAt: inviteCode.usedAt?.toISOString() ?? null,
    usedByUserId: inviteCode.usedByUserId,
    usedByEmail,
    usedByName,
    classId: inviteCode.classId,
    classCode,
    createdAt: inviteCode.createdAt.toISOString(),
  };
}

function buildStatusCondition(status: TListInviteCodesQuery["status"]): SQL | undefined {
  const now = new Date();

  switch (status) {
    case "used":
      return isNotNull(inviteCodes.usedAt);
    case "revoked":
      return and(isNull(inviteCodes.usedAt), isNotNull(inviteCodes.revokedAt));
    case "expired":
      return and(
        isNull(inviteCodes.usedAt),
        isNull(inviteCodes.revokedAt),
        lte(inviteCodes.expiresAt, now),
      );
    case "active":
      return and(
        isNull(inviteCodes.usedAt),
        isNull(inviteCodes.revokedAt),
        gt(inviteCodes.expiresAt, now),
      );
    default:
      return undefined;
  }
}

export class InviteCodesService {
  constructor(private readonly database: Database = db) {}

  public async createBatch({
    data,
    createdById,
  }: TCreateInviteCodesOptions): Promise<TInviteCodeResponse[]> {
    const expiresAt = new Date(
      Date.now() + (data.expiresInDays ?? DEFAULT_EXPIRES_IN_DAYS) * DAY_MS,
    );
    const classRecord = data.classId ? await this.requireActiveClass(data.classId) : null;
    const codes = new Set<string>();

    while (codes.size < data.count) {
      codes.add(generateInviteCode());
    }

    const created = await this.database
      .insert(inviteCodes)
      .values(
        [...codes].map((code) => ({
          code,
          note: data.note?.trim() || null,
          expiresAt,
          createdById,
          classId: classRecord?.id ?? null,
        })),
      )
      .returning();

    inviteLogger.info({ count: created.length, createdById }, "invite codes created");

    return created.map((inviteCode) =>
      formatInviteCode({
        inviteCode,
        usedByEmail: null,
        usedByName: null,
        classCode: classRecord?.code ?? null,
      }),
    );
  }

  private async requireActiveClass(classId: string): Promise<TClass> {
    const [classRecord] = await this.database
      .select()
      .from(classes)
      .where(eq(classes.id, classId))
      .limit(1);

    if (!classRecord) {
      throw new NotFoundError("Không tìm thấy lớp học.");
    }

    if (classRecord.status !== "active") {
      throw new BadRequestError("Lớp học đã đóng, không thể gắn vào mã mời.");
    }

    return classRecord;
  }

  private async findClassCode(classId: string | null): Promise<string | null> {
    if (!classId) return null;

    const [classRecord] = await this.database
      .select({ code: classes.code })
      .from(classes)
      .where(eq(classes.id, classId))
      .limit(1);

    return classRecord?.code ?? null;
  }

  public async list({
    page = 1,
    limit = 20,
    status = "all",
  }: TListInviteCodesQuery): Promise<TPaginatedInviteCodesResponse> {
    const where = buildStatusCondition(status);

    const rows = await this.database
      .select({
        inviteCode: inviteCodes,
        usedByEmail: users.email,
        usedByName: users.fullName,
        classCode: classes.code,
      })
      .from(inviteCodes)
      .leftJoin(users, eq(users.id, inviteCodes.usedByUserId))
      .leftJoin(classes, eq(classes.id, inviteCodes.classId))
      .where(where)
      .orderBy(desc(inviteCodes.createdAt))
      .limit(limit)
      .offset((page - 1) * limit);

    const [countRow] = await this.database
      .select({ total: sql<number>`count(*)` })
      .from(inviteCodes)
      .where(where);

    return {
      items: rows.map(formatInviteCode),
      total: countRow?.total ?? 0,
      page,
      limit,
    };
  }

  public async revoke(id: string): Promise<TInviteCodeResponse> {
    const [existing] = await this.database
      .select()
      .from(inviteCodes)
      .where(eq(inviteCodes.id, id))
      .limit(1);

    if (!existing) {
      throw new NotFoundError("Không tìm thấy mã mời.");
    }

    if (existing.usedAt) {
      throw new BadRequestError("Mã mời đã được sử dụng nên không thể thu hồi.");
    }

    const classCode = await this.findClassCode(existing.classId);

    if (existing.revokedAt) {
      return formatInviteCode({
        inviteCode: existing,
        usedByEmail: null,
        usedByName: null,
        classCode,
      });
    }

    const [revoked] = await this.database
      .update(inviteCodes)
      .set({ revokedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(inviteCodes.id, id), isNull(inviteCodes.usedAt)))
      .returning();

    if (!revoked) {
      throw new BadRequestError("Mã mời đã được sử dụng nên không thể thu hồi.");
    }

    inviteLogger.info({ inviteCodeId: id }, "invite code revoked");

    return formatInviteCode({
      inviteCode: revoked,
      usedByEmail: null,
      usedByName: null,
      classCode,
    });
  }

  /** Kiểm tra mã còn dùng được. Mọi lý do không hợp lệ đều trả cùng một lỗi để không lộ thông tin. */
  public async assertUsable(rawCode: string): Promise<TInviteCode> {
    const code = normalizeInviteCode(rawCode);

    const [inviteCode] = await this.database
      .select()
      .from(inviteCodes)
      .where(eq(inviteCodes.code, code))
      .limit(1);

    if (!inviteCode || resolveInviteCodeStatus(inviteCode) !== "active") {
      inviteLogger.warn({ reason: "invalid_invite_code" }, "invite code rejected");

      throw new BadRequestError(INVALID_CODE_MESSAGE);
    }

    return inviteCode;
  }

  public async register({
    data,
    clientInfo,
  }: TRegisterOptions): Promise<{ user: TUser; sessionToken: string }> {
    const inviteCode = await this.assertUsable(data.code);
    const email = data.email.toLowerCase().trim();

    const [existingUser] = await this.database
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser) {
      throw new BadRequestError("Email này đã được sử dụng trong hệ thống.");
    }

    const firebaseUid = await this.createFirebaseAccount({
      email,
      password: data.password,
      fullName: data.fullName.trim(),
    });

    let claimedCode = false;

    try {
      // D1 không có transaction tương tác: giành mã bằng một UPDATE nguyên tử trước,
      // rồi ghi phần còn lại trong một batch; batch lỗi thì nhả mã lại.
      const [claimed] = await this.database
        .update(inviteCodes)
        .set({ usedAt: new Date(), updatedAt: new Date() })
        .where(
          and(
            eq(inviteCodes.id, inviteCode.id),
            isNull(inviteCodes.usedAt),
            isNull(inviteCodes.revokedAt),
            gt(inviteCodes.expiresAt, new Date()),
          ),
        )
        .returning({ id: inviteCodes.id });

      if (!claimed) {
        throw new BadRequestError(INVALID_CODE_MESSAGE);
      }

      claimedCode = true;

      const userId = crypto.randomUUID();
      const sessionToken = generateSessionToken();
      const studentCode = await issueStudentCode(this.database);
      const shouldEnroll = inviteCode.classId
        ? await this.isClassActive(inviteCode.classId)
        : false;

      await runBatch(this.database, [
        this.database.insert(users).values({
          id: userId,
          email,
          fullName: data.fullName.trim(),
          role: "student",
          firebaseUid,
          isActive: true,
        }),
        this.database.insert(studentProfiles).values({ userId, studentCode }),
        ...(inviteCode.classId && shouldEnroll
          ? [
              this.database
                .insert(classEnrollments)
                .values({ classId: inviteCode.classId, studentId: userId }),
            ]
          : []),
        this.database
          .update(inviteCodes)
          .set({ usedByUserId: userId })
          .where(eq(inviteCodes.id, inviteCode.id)),
        this.database.insert(sessions).values({
          userId,
          sessionToken: hashSessionToken(sessionToken),
          userAgent: clientInfo.userAgent || null,
          ipAddress: clientInfo.ipAddress || null,
          expiresAt: new Date(Date.now() + SESSION_COOKIE_MAX_AGE * 1000),
        }),
      ]);

      const [newUser] = await this.database.select().from(users).where(eq(users.id, userId));

      if (!newUser) {
        throw new AppError("Không thể khởi tạo người dùng.", 500, "INTERNAL_ERROR");
      }

      const result = { user: newUser, sessionToken, studentCode };

      setRequestUserId(result.user.id);
      inviteLogger.info({ inviteCodeId: inviteCode.id, userId: result.user.id }, "user registered");

      queueWelcomeEmail({
        to: result.user.email,
        fullName: result.user.fullName,
        role: "student",
        studentCode: result.studentCode,
      });

      return { user: result.user, sessionToken: result.sessionToken };
    } catch (error) {
      if (claimedCode) await this.releaseInviteCode(inviteCode.id);

      await this.cleanupFirebaseAccount(firebaseUid);

      throw error;
    }
  }

  /** Lớp đã đóng sau khi phát mã thì bỏ qua việc xếp lớp, Student vẫn đăng ký được. */
  private async isClassActive(classId: string): Promise<boolean> {
    const [classRecord] = await this.database
      .select({ status: classes.status })
      .from(classes)
      .where(eq(classes.id, classId))
      .limit(1);

    return classRecord?.status === "active";
  }

  private async releaseInviteCode(id: string): Promise<void> {
    try {
      await this.database
        .update(inviteCodes)
        .set({ usedAt: null, usedByUserId: null, updatedAt: new Date() })
        .where(eq(inviteCodes.id, id));
    } catch (error) {
      inviteLogger.error({ err: error, inviteCodeId: id }, "failed to release invite code");
    }
  }

  private async createFirebaseAccount({
    email,
    password,
    fullName,
  }: {
    email: string;
    password: string;
    fullName: string;
  }): Promise<string> {
    try {
      const { uid } = await createOrReplaceFirebaseUser({ email, password, displayName: fullName });

      return uid;
    } catch (error) {
      inviteLogger.warn(
        { err: error, service: "firebase", operation: "createFirebaseUser", outcome: "failure" },
        "failed to create Firebase user",
      );

      throw new BadRequestError("Không thể tạo tài khoản. Email có thể đã được sử dụng.");
    }
  }

  private async cleanupFirebaseAccount(uid: string): Promise<void> {
    try {
      await deleteFirebaseUser(uid);
    } catch (error) {
      inviteLogger.error(
        { err: error, service: "firebase", operation: "deleteFirebaseUser", outcome: "failure" },
        "failed to roll back Firebase user",
      );
    }
  }
}
