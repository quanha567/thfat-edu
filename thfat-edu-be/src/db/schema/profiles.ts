import { type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import { sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import { createdAtColumn, updatedAtColumn, uuidColumn, uuidPrimaryKey } from "../columns";
import { users } from "./users";

export const studentProfiles = sqliteTable(
  "student_profiles",
  {
    id: uuidPrimaryKey(),
    userId: uuidColumn("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    studentCode: text("student_code"),
    grade: text("grade"),
    schoolName: text("school_name"),
    /** Ngày sinh dạng YYYY-MM-DD, giống kiểu date của Postgres. */
    dateOfBirth: text("date_of_birth"),
    parentPhone: text("parent_phone"),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [uniqueIndex("uq_student_profiles_student_code").on(table.studentCode)],
);

export const teacherProfiles = sqliteTable("teacher_profiles", {
  id: uuidPrimaryKey(),
  userId: uuidColumn("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  teacherCode: text("teacher_code"),
  department: text("department"),
  bio: text("bio"),
  createdAt: createdAtColumn(),
  updatedAt: updatedAtColumn(),
});

export type TStudentProfile = InferSelectModel<typeof studentProfiles>;
export type TNewStudentProfile = InferInsertModel<typeof studentProfiles>;

export type TTeacherProfile = InferSelectModel<typeof teacherProfiles>;
export type TNewTeacherProfile = InferInsertModel<typeof teacherProfiles>;
