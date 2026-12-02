import { type InferInsertModel, type InferSelectModel, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import {
  createdAtColumn,
  enumCheck,
  enumType,
  timestampColumn,
  updatedAtColumn,
  uuidColumn,
  uuidPrimaryKey,
} from "../columns";
import { users } from "./users";

export const classStatusEnum = enumType("class_status", ["active", "closed"]);

export const classTeacherRoleEnum = enumType("class_teacher_role", ["lead", "assistant"]);

export const classes = sqliteTable(
  "classes",
  {
    id: uuidPrimaryKey(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    academicYear: integer("academic_year").notNull(),
    status: classStatusEnum("status").default("active").notNull(),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex("uq_classes_academic_year_code").on(table.academicYear, table.code),
    index("idx_classes_academic_year").on(table.academicYear),
    enumCheck({
      name: "ck_classes_status",
      column: table.status,
      values: classStatusEnum.enumValues,
    }),
  ],
);

export const classEnrollments = sqliteTable(
  "class_enrollments",
  {
    id: uuidPrimaryKey(),
    classId: uuidColumn("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "restrict" }),
    studentId: uuidColumn("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    joinedAt: createdAtColumn("joined_at"),
    leftAt: timestampColumn("left_at"),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    // Mỗi Student chỉ có tối đa một Class Enrollment đang hoạt động (chưa có ngày rời).
    uniqueIndex("uq_class_enrollments_active_student")
      .on(table.studentId)
      .where(sql`${table.leftAt} is null`),
    index("idx_class_enrollments_class_id").on(table.classId),
    index("idx_class_enrollments_student_id").on(table.studentId),
  ],
);

export const classTeachers = sqliteTable(
  "class_teachers",
  {
    id: uuidPrimaryKey(),
    classId: uuidColumn("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    teacherId: uuidColumn("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: classTeacherRoleEnum("role").default("lead").notNull(),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex("uq_class_teachers_class_teacher").on(table.classId, table.teacherId),
    index("idx_class_teachers_teacher_id").on(table.teacherId),
    enumCheck({
      name: "ck_class_teachers_role",
      column: table.role,
      values: classTeacherRoleEnum.enumValues,
    }),
  ],
);

/** Buổi học lặp hàng tuần của lớp. `dayOfWeek`: 1 = thứ Hai … 7 = Chủ nhật. */
export const classSessions = sqliteTable(
  "class_sessions",
  {
    id: uuidPrimaryKey(),
    classId: uuidColumn("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    dayOfWeek: integer("day_of_week").notNull(),
    /** Giờ dạng HH:MM:SS, giống kiểu time của Postgres. */
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    location: text("location"),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [index("idx_class_sessions_class_id").on(table.classId)],
);

/** Bộ đếm STT của Student Code, một dòng cho mỗi năm đăng ký. */
export const studentCodeCounters = sqliteTable("student_code_counters", {
  year: integer("year").primaryKey(),
  lastValue: integer("last_value").notNull().default(0),
});

export type TClass = InferSelectModel<typeof classes>;
export type TNewClass = InferInsertModel<typeof classes>;
export type TClassStatus = (typeof classStatusEnum.enumValues)[number];

export type TClassTeacher = InferSelectModel<typeof classTeachers>;
export type TClassTeacherRole = (typeof classTeacherRoleEnum.enumValues)[number];

export type TClassSession = InferSelectModel<typeof classSessions>;
export type TNewClassSession = InferInsertModel<typeof classSessions>;

export type TClassEnrollment = InferSelectModel<typeof classEnrollments>;
export type TNewClassEnrollment = InferInsertModel<typeof classEnrollments>;
