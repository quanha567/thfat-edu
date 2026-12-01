import { type InferInsertModel, type InferSelectModel, sql } from "drizzle-orm";
import {
  index,
  integer,
  pgEnum,
  pgTable,
  smallint,
  time,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { users } from "./users";

export const classStatusEnum = pgEnum("class_status", ["active", "closed"]);

export const classTeacherRoleEnum = pgEnum("class_teacher_role", ["lead", "assistant"]);

export const classes = pgTable(
  "classes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: varchar("code", { length: 20 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    academicYear: integer("academic_year").notNull(),
    status: classStatusEnum("status").default("active").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_classes_academic_year_code").on(table.academicYear, table.code),
    index("idx_classes_academic_year").on(table.academicYear),
  ],
);

export const classEnrollments = pgTable(
  "class_enrollments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "restrict" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
    leftAt: timestamp("left_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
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

export const classTeachers = pgTable(
  "class_teachers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: classTeacherRoleEnum("role").default("lead").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_class_teachers_class_teacher").on(table.classId, table.teacherId),
    index("idx_class_teachers_teacher_id").on(table.teacherId),
  ],
);

/** Buổi học lặp hàng tuần của lớp. `dayOfWeek`: 1 = thứ Hai … 7 = Chủ nhật. */
export const classSessions = pgTable(
  "class_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    dayOfWeek: smallint("day_of_week").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    location: varchar("location", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("idx_class_sessions_class_id").on(table.classId)],
);

/** Bộ đếm STT của Student Code, một dòng cho mỗi năm đăng ký. */
export const studentCodeCounters = pgTable("student_code_counters", {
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
