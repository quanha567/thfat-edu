import { and, asc, desc, eq, inArray, isNull, type SQL, sql } from "drizzle-orm";

import { createModuleLogger } from "../../config/logger";
import { type Database, db } from "../../db";
import { runBatch } from "../../db/batch";
import { containsAny } from "../../db/like";
import { classEnrollments, classes, studentProfiles, type TClass, users } from "../../db/schema";
import { BadRequestError, ConflictError, NotFoundError } from "../../middlewares/error-handler";
import { listClassSessions, listClassTeachers } from "./class-schedule.service";
import {
  type TClassDetailResponse,
  type TClassResponse,
  type TCreateClassBody,
  type TCurrentClass,
  type TListClassesQuery,
  type TPaginatedClassesResponse,
  type TUpdateClassBody,
} from "./classes.model";

const classesLogger = createModuleLogger("classes");

const DUPLICATE_CODE_MESSAGE = "Mã lớp đã tồn tại trong năm học này.";

export type TEnrollmentOptions = {
  classId: string;
  studentId: string;
};

export function normalizeClassCode(code: string): string {
  return code.trim().toUpperCase();
}

function formatClass({
  classRecord,
  studentCount,
}: {
  classRecord: TClass;
  studentCount: number;
}): TClassResponse {
  return {
    id: classRecord.id,
    code: classRecord.code,
    name: classRecord.name,
    academicYear: classRecord.academicYear,
    status: classRecord.status,
    studentCount,
    createdAt: classRecord.createdAt.toISOString(),
    updatedAt: classRecord.updatedAt.toISOString(),
  };
}

/** Lớp đang hoạt động của từng User (Student chưa xếp lớp thì không có trong kết quả). */
export async function findCurrentClasses({
  database,
  userIds,
}: {
  database: Pick<Database, "select">;
  userIds: string[];
}): Promise<Map<string, TCurrentClass>> {
  const result = new Map<string, TCurrentClass>();

  if (userIds.length === 0) return result;

  const rows = await database
    .select({
      studentId: classEnrollments.studentId,
      id: classes.id,
      code: classes.code,
      name: classes.name,
      academicYear: classes.academicYear,
    })
    .from(classEnrollments)
    .innerJoin(classes, eq(classes.id, classEnrollments.classId))
    .where(and(inArray(classEnrollments.studentId, userIds), isNull(classEnrollments.leftAt)));

  for (const { studentId, ...currentClass } of rows) {
    result.set(studentId, currentClass);
  }

  return result;
}

export class ClassesService {
  constructor(private readonly database: Database = db) {}

  public async list({
    page = 1,
    limit = 20,
    search,
    academicYear,
    status = "all",
  }: TListClassesQuery): Promise<TPaginatedClassesResponse> {
    const conditions: SQL[] = [];

    if (status !== "all") conditions.push(eq(classes.status, status));
    if (academicYear !== undefined) conditions.push(eq(classes.academicYear, academicYear));

    if (search && search.trim().length > 0) {
      conditions.push(containsAny({ columns: [classes.code, classes.name], term: search }));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await this.database
      .select({
        classRecord: classes,
        studentCount: sql<number>`count(${classEnrollments.id})`,
      })
      .from(classes)
      .leftJoin(
        classEnrollments,
        and(eq(classEnrollments.classId, classes.id), isNull(classEnrollments.leftAt)),
      )
      .where(where)
      .groupBy(classes.id)
      .orderBy(desc(classes.academicYear), asc(classes.code))
      .limit(limit)
      .offset((page - 1) * limit);

    const [countRow] = await this.database
      .select({ total: sql<number>`count(*)` })
      .from(classes)
      .where(where);

    return {
      items: rows.map(formatClass),
      total: countRow?.total ?? 0,
      page,
      limit,
    };
  }

  public async getById(id: string): Promise<TClassDetailResponse> {
    const classRecord = await this.requireClass(id);

    const students = await this.database
      .select({
        userId: users.id,
        fullName: users.fullName,
        email: users.email,
        avatarUrl: users.avatarUrl,
        gender: users.gender,
        studentCode: studentProfiles.studentCode,
        joinedAt: classEnrollments.joinedAt,
      })
      .from(classEnrollments)
      .innerJoin(users, eq(users.id, classEnrollments.studentId))
      .leftJoin(studentProfiles, eq(studentProfiles.userId, users.id))
      .where(and(eq(classEnrollments.classId, id), isNull(classEnrollments.leftAt)))
      .orderBy(asc(studentProfiles.studentCode));

    const [teachers, sessions] = await Promise.all([
      listClassTeachers({ database: this.database, classId: id }),
      listClassSessions({ database: this.database, classId: id }),
    ]);

    return {
      ...formatClass({ classRecord, studentCount: students.length }),
      teachers,
      sessions,
      students: students.map((student) => ({
        ...student,
        joinedAt: student.joinedAt.toISOString(),
      })),
    };
  }

  public async create(data: TCreateClassBody): Promise<TClassResponse> {
    const code = normalizeClassCode(data.code);

    await this.assertCodeAvailable({ code, academicYear: data.academicYear });

    const [created] = await this.database
      .insert(classes)
      .values({ code, name: data.name.trim(), academicYear: data.academicYear })
      .returning();

    if (!created) {
      throw new BadRequestError("Không thể tạo lớp học.");
    }

    classesLogger.info({ classId: created.id, code }, "class created");

    return formatClass({ classRecord: created, studentCount: 0 });
  }

  public async update({
    id,
    data,
  }: {
    id: string;
    data: TUpdateClassBody;
  }): Promise<TClassResponse> {
    const existing = await this.requireClass(id);
    const code = data.code ? normalizeClassCode(data.code) : undefined;

    if (code && code !== existing.code) {
      await this.assertCodeAvailable({ code, academicYear: existing.academicYear });
    }

    const [updated] = await this.database
      .update(classes)
      .set({
        ...(code ? { code } : {}),
        ...(data.name ? { name: data.name.trim() } : {}),
        updatedAt: new Date(),
      })
      .where(eq(classes.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundError("Không tìm thấy lớp học.");
    }

    return formatClass({ classRecord: updated, studentCount: await this.countStudents(id) });
  }

  public async close(id: string): Promise<TClassResponse> {
    await this.requireClass(id);

    const [closed] = await this.database
      .update(classes)
      .set({ status: "closed", updatedAt: new Date() })
      .where(eq(classes.id, id))
      .returning();

    if (!closed) {
      throw new NotFoundError("Không tìm thấy lớp học.");
    }

    classesLogger.info({ classId: id }, "class closed");

    return formatClass({ classRecord: closed, studentCount: await this.countStudents(id) });
  }

  /** Chỉ xóa được lớp chưa từng có học sinh; lớp đã có lịch sử xếp lớp thì phải đóng. */
  public async remove(id: string): Promise<void> {
    await this.requireClass(id);

    const [{ total } = { total: 0 }] = await this.database
      .select({ total: sql<number>`count(*)` })
      .from(classEnrollments)
      .where(eq(classEnrollments.classId, id));

    if (total > 0) {
      throw new ConflictError("Lớp đã từng có học sinh nên không thể xóa, hãy đóng lớp.");
    }

    await this.database.delete(classes).where(eq(classes.id, id));

    classesLogger.info({ classId: id }, "class deleted");
  }

  /** Xếp Student vào lớp. Đang ở lớp khác thì chuyển: dòng cũ được đóng, lịch sử giữ lại. */
  public async enroll({ classId, studentId }: TEnrollmentOptions): Promise<void> {
    const classRecord = await this.requireClass(classId);

    if (classRecord.status !== "active") {
      throw new BadRequestError("Lớp học đã đóng, không thể thêm học sinh.");
    }

    await this.requireStudent(studentId);

    const [current] = await this.database
      .select()
      .from(classEnrollments)
      .where(and(eq(classEnrollments.studentId, studentId), isNull(classEnrollments.leftAt)))
      .limit(1);

    if (current?.classId !== classId) {
      // Đóng dòng cũ và mở dòng mới trong một batch nguyên tử. Nếu có yêu cầu khác chen vào giữa,
      // chỉ mục duy nhất "một enrollment đang hoạt động mỗi Student" làm cả batch thất bại.
      await runBatch(this.database, [
        ...(current
          ? [
              this.database
                .update(classEnrollments)
                .set({ leftAt: new Date(), updatedAt: new Date() })
                .where(eq(classEnrollments.id, current.id)),
            ]
          : []),
        this.database.insert(classEnrollments).values({ classId, studentId }),
      ]);
    }

    classesLogger.info({ classId, studentId }, "student enrolled");
  }

  public async unenroll({ classId, studentId }: TEnrollmentOptions): Promise<void> {
    const removed = await this.database
      .update(classEnrollments)
      .set({ leftAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(classEnrollments.classId, classId),
          eq(classEnrollments.studentId, studentId),
          isNull(classEnrollments.leftAt),
        ),
      )
      .returning({ id: classEnrollments.id });

    if (removed.length === 0) {
      throw new NotFoundError("Học sinh không thuộc lớp này.");
    }

    classesLogger.info({ classId, studentId }, "student removed from class");
  }

  private async requireClass(id: string): Promise<TClass> {
    const [classRecord] = await this.database
      .select()
      .from(classes)
      .where(eq(classes.id, id))
      .limit(1);

    if (!classRecord) {
      throw new NotFoundError("Không tìm thấy lớp học.");
    }

    return classRecord;
  }

  private async requireStudent(studentId: string): Promise<void> {
    const [student] = await this.database
      .select({ role: users.role, deletedAt: users.deletedAt })
      .from(users)
      .where(eq(users.id, studentId))
      .limit(1);

    if (!student || student.deletedAt) {
      throw new NotFoundError("Không tìm thấy học sinh.");
    }

    if (student.role !== "student") {
      throw new BadRequestError("Chỉ có thể xếp học sinh vào lớp.");
    }
  }

  private async assertCodeAvailable({
    code,
    academicYear,
  }: {
    code: string;
    academicYear: number;
  }): Promise<void> {
    const [duplicate] = await this.database
      .select({ id: classes.id })
      .from(classes)
      .where(and(eq(classes.code, code), eq(classes.academicYear, academicYear)))
      .limit(1);

    if (duplicate) {
      throw new ConflictError(DUPLICATE_CODE_MESSAGE);
    }
  }

  private async countStudents(classId: string): Promise<number> {
    const [row] = await this.database
      .select({ total: sql<number>`count(*)` })
      .from(classEnrollments)
      .where(and(eq(classEnrollments.classId, classId), isNull(classEnrollments.leftAt)));

    return row?.total ?? 0;
  }
}
