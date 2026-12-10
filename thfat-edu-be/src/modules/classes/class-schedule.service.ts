import { and, asc, eq, inArray, isNull, ne } from "drizzle-orm";

import { createModuleLogger } from "../../config/logger";
import { type Database, db } from "../../db";
import {
  classEnrollments,
  classes,
  classSessions,
  classTeachers,
  type TClassSession,
  users,
} from "../../db/schema";
import { BadRequestError, ConflictError, NotFoundError } from "../../middlewares/error-handler";
import {
  type TAssignTeacherBody,
  type TClassSessionResponse,
  type TClassTeacherResponse,
  type TScheduleItemResponse,
  type TScheduleResponse,
  type TSessionBody,
  type TSessionMutationResponse,
} from "./class-schedule.model";
import { formatTime, rangesOverlap, toMinutes } from "./class-schedule.utils";

const scheduleLogger = createModuleLogger("class-schedule");

export type TSessionOptions = {
  classId: string;
  data: TSessionBody;
};

export type TUpdateSessionOptions = TSessionOptions & {
  sessionId: string;
};

export type TMyScheduleOptions = {
  userId: string;
  role: "student" | "teacher";
};

function formatSession(session: TClassSession): TClassSessionResponse {
  return {
    id: session.id,
    classId: session.classId,
    dayOfWeek: session.dayOfWeek,
    startTime: formatTime(session.startTime),
    endTime: formatTime(session.endTime),
    location: session.location,
  };
}

export async function listClassTeachers({
  database,
  classId,
}: {
  database: Pick<Database, "select">;
  classId: string;
}): Promise<TClassTeacherResponse[]> {
  return database
    .select({
      teacherId: users.id,
      fullName: users.fullName,
      email: users.email,
      avatarUrl: users.avatarUrl,
      gender: users.gender,
      role: classTeachers.role,
    })
    .from(classTeachers)
    .innerJoin(users, eq(users.id, classTeachers.teacherId))
    .where(eq(classTeachers.classId, classId))
    .orderBy(asc(classTeachers.role), asc(users.fullName));
}

export async function listClassSessions({
  database,
  classId,
}: {
  database: Pick<Database, "select">;
  classId: string;
}): Promise<TClassSessionResponse[]> {
  const rows = await database
    .select()
    .from(classSessions)
    .where(eq(classSessions.classId, classId))
    .orderBy(asc(classSessions.dayOfWeek), asc(classSessions.startTime));

  return rows.map(formatSession);
}

export class ClassScheduleService {
  constructor(private readonly database: Database = db) {}

  public async assignTeacher({
    classId,
    data,
  }: {
    classId: string;
    data: TAssignTeacherBody;
  }): Promise<TClassTeacherResponse[]> {
    await this.requireClass(classId);

    const [teacher] = await this.database
      .select({ role: users.role, deletedAt: users.deletedAt })
      .from(users)
      .where(eq(users.id, data.teacherId))
      .limit(1);

    if (!teacher || teacher.deletedAt) {
      throw new NotFoundError("Không tìm thấy giáo viên.");
    }

    if (teacher.role !== "teacher") {
      throw new BadRequestError("Chỉ có thể gán người dùng có vai trò giáo viên.");
    }

    const role = data.role ?? "lead";

    await this.database
      .insert(classTeachers)
      .values({ classId, teacherId: data.teacherId, role })
      .onConflictDoUpdate({
        target: [classTeachers.classId, classTeachers.teacherId],
        set: { role, updatedAt: new Date() },
      });

    scheduleLogger.info({ classId, teacherId: data.teacherId, role }, "teacher assigned");

    return listClassTeachers({ database: this.database, classId });
  }

  public async removeTeacher({
    classId,
    teacherId,
  }: {
    classId: string;
    teacherId: string;
  }): Promise<void> {
    const removed = await this.database
      .delete(classTeachers)
      .where(and(eq(classTeachers.classId, classId), eq(classTeachers.teacherId, teacherId)))
      .returning({ id: classTeachers.id });

    if (removed.length === 0) {
      throw new NotFoundError("Giáo viên không thuộc lớp này.");
    }

    scheduleLogger.info({ classId, teacherId }, "teacher removed from class");
  }

  public async createSession({
    classId,
    data,
  }: TSessionOptions): Promise<TSessionMutationResponse> {
    await this.requireClass(classId);
    await this.assertNoClassOverlap({ classId, data });

    const [created] = await this.database
      .insert(classSessions)
      .values({ classId, ...this.toSessionValues(data) })
      .returning();

    if (!created) {
      throw new BadRequestError("Không thể tạo buổi học.");
    }

    return {
      session: formatSession(created),
      warnings: await this.findTeacherConflicts({ classId, data }),
    };
  }

  public async updateSession({
    classId,
    sessionId,
    data,
  }: TUpdateSessionOptions): Promise<TSessionMutationResponse> {
    await this.requireSession({ classId, sessionId });
    await this.assertNoClassOverlap({ classId, data, ignoreSessionId: sessionId });

    const [updated] = await this.database
      .update(classSessions)
      .set({ ...this.toSessionValues(data), updatedAt: new Date() })
      .where(eq(classSessions.id, sessionId))
      .returning();

    if (!updated) {
      throw new NotFoundError("Không tìm thấy buổi học.");
    }

    return {
      session: formatSession(updated),
      warnings: await this.findTeacherConflicts({
        classId,
        data,
        ignoreSessionId: sessionId,
      }),
    };
  }

  public async deleteSession({
    classId,
    sessionId,
  }: {
    classId: string;
    sessionId: string;
  }): Promise<void> {
    await this.requireSession({ classId, sessionId });
    await this.database.delete(classSessions).where(eq(classSessions.id, sessionId));
  }

  /** Lịch học hàng tuần: Student theo lớp hiện tại, Teacher theo mọi lớp đang mở được gán. */
  public async getMySchedule({ userId, role }: TMyScheduleOptions): Promise<TScheduleResponse> {
    const classIds = await this.findScheduleClassIds({ userId, role });

    if (classIds.length === 0) return { items: [] };

    const rows = await this.database
      .select({
        session: classSessions,
        classCode: classes.code,
        className: classes.name,
      })
      .from(classSessions)
      .innerJoin(classes, eq(classes.id, classSessions.classId))
      .where(and(inArray(classSessions.classId, classIds), eq(classes.status, "active")))
      .orderBy(asc(classSessions.dayOfWeek), asc(classSessions.startTime));

    const teachers = await this.database
      .select({
        classId: classTeachers.classId,
        fullName: users.fullName,
        role: classTeachers.role,
      })
      .from(classTeachers)
      .innerJoin(users, eq(users.id, classTeachers.teacherId))
      .where(inArray(classTeachers.classId, classIds));

    const items: TScheduleItemResponse[] = rows.map(({ session, classCode, className }) => ({
      sessionId: session.id,
      classId: session.classId,
      classCode,
      className,
      dayOfWeek: session.dayOfWeek,
      startTime: formatTime(session.startTime),
      endTime: formatTime(session.endTime),
      location: session.location,
      teachers: teachers
        .filter((teacher) => teacher.classId === session.classId)
        .map(({ fullName, role: teacherRole }) => ({ fullName, role: teacherRole })),
    }));

    return { items };
  }

  private async findScheduleClassIds({ userId, role }: TMyScheduleOptions): Promise<string[]> {
    if (role === "student") {
      const rows = await this.database
        .select({ classId: classEnrollments.classId })
        .from(classEnrollments)
        .where(and(eq(classEnrollments.studentId, userId), isNull(classEnrollments.leftAt)));

      return rows.map((row) => row.classId);
    }

    const rows = await this.database
      .select({ classId: classTeachers.classId })
      .from(classTeachers)
      .where(eq(classTeachers.teacherId, userId));

    return rows.map((row) => row.classId);
  }

  private toSessionValues(data: TSessionBody) {
    return {
      dayOfWeek: data.dayOfWeek,
      startTime: data.startTime,
      endTime: data.endTime,
      location: data.location?.trim() || null,
    };
  }

  private assertValidRange(data: TSessionBody): void {
    if (toMinutes(data.endTime) <= toMinutes(data.startTime)) {
      throw new BadRequestError("Giờ kết thúc phải sau giờ bắt đầu.");
    }
  }

  /** Cùng một lớp không được có hai buổi trùng giờ trong ngày. */
  private async assertNoClassOverlap({
    classId,
    data,
    ignoreSessionId,
  }: TSessionOptions & { ignoreSessionId?: string }): Promise<void> {
    this.assertValidRange(data);

    const sameDay = await this.database
      .select()
      .from(classSessions)
      .where(
        and(
          eq(classSessions.classId, classId),
          eq(classSessions.dayOfWeek, data.dayOfWeek),
          ignoreSessionId ? ne(classSessions.id, ignoreSessionId) : undefined,
        ),
      );

    const clash = sameDay.find((session) => rangesOverlap(session, data));

    if (clash) {
      throw new ConflictError(
        `Trùng giờ với buổi ${formatTime(clash.startTime)}–${formatTime(clash.endTime)} của lớp này.`,
      );
    }
  }

  /** Giáo viên của lớp đang dạy lớp khác cùng khung giờ: chỉ cảnh báo, vẫn cho lưu. */
  private async findTeacherConflicts({
    classId,
    data,
    ignoreSessionId,
  }: TSessionOptions & { ignoreSessionId?: string }): Promise<string[]> {
    const own = await listClassTeachers({ database: this.database, classId });

    if (own.length === 0) return [];

    const rows = await this.database
      .select({
        session: classSessions,
        classCode: classes.code,
        teacherId: classTeachers.teacherId,
      })
      .from(classTeachers)
      .innerJoin(classSessions, eq(classSessions.classId, classTeachers.classId))
      .innerJoin(classes, eq(classes.id, classTeachers.classId))
      .where(
        and(
          inArray(
            classTeachers.teacherId,
            own.map((teacher) => teacher.teacherId),
          ),
          ne(classTeachers.classId, classId),
          eq(classes.status, "active"),
          eq(classSessions.dayOfWeek, data.dayOfWeek),
          ignoreSessionId ? ne(classSessions.id, ignoreSessionId) : undefined,
        ),
      );

    return rows
      .filter(({ session }) => rangesOverlap(session, data))
      .map(({ session, classCode, teacherId }) => {
        const teacherName = own.find((teacher) => teacher.teacherId === teacherId)?.fullName;

        return `${teacherName} đang dạy lớp ${classCode} lúc ${formatTime(session.startTime)}–${formatTime(session.endTime)}.`;
      });
  }

  private async requireClass(classId: string): Promise<void> {
    const [found] = await this.database
      .select({ id: classes.id })
      .from(classes)
      .where(eq(classes.id, classId))
      .limit(1);

    if (!found) {
      throw new NotFoundError("Không tìm thấy lớp học.");
    }
  }

  private async requireSession({
    classId,
    sessionId,
  }: {
    classId: string;
    sessionId: string;
  }): Promise<void> {
    const [found] = await this.database
      .select({ id: classSessions.id })
      .from(classSessions)
      .where(and(eq(classSessions.id, sessionId), eq(classSessions.classId, classId)))
      .limit(1);

    if (!found) {
      throw new NotFoundError("Không tìm thấy buổi học.");
    }
  }
}
