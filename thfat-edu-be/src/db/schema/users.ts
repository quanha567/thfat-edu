import { type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";

import {
  booleanColumn,
  createdAtColumn,
  enumCheck,
  enumType,
  timestampColumn,
  updatedAtColumn,
  uuidPrimaryKey,
} from "../columns";

export const userRoleEnum = enumType("user_role", ["student", "teacher", "admin"]);
export const userGenderEnum = enumType("user_gender", ["male", "female", "other"]);

export const users = sqliteTable(
  "users",
  {
    id: uuidPrimaryKey(),
    firebaseUid: text("firebase_uid").unique(),
    email: text("email").notNull().unique(),
    fullName: text("full_name").notNull(),
    avatarUrl: text("avatar_url"),
    gender: userGenderEnum("gender"),
    role: userRoleEnum("role").default("student").notNull(),
    isActive: booleanColumn("is_active").default(true).notNull(),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
    deletedAt: timestampColumn("deleted_at"),
  },
  (table) => [
    enumCheck({ name: "ck_users_role", column: table.role, values: userRoleEnum.enumValues }),
    enumCheck({
      name: "ck_users_gender",
      column: table.gender,
      values: userGenderEnum.enumValues,
    }),
  ],
);

export type TUser = InferSelectModel<typeof users>;
export type TNewUser = InferInsertModel<typeof users>;
export type TUserRole = (typeof userRoleEnum.enumValues)[number];
export type TUserGender = (typeof userGenderEnum.enumValues)[number];
