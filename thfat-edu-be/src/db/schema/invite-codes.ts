import { type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

import {
  createdAtColumn,
  timestampColumn,
  updatedAtColumn,
  uuidColumn,
  uuidPrimaryKey,
} from "../columns";
import { classes } from "./classes";
import { users } from "./users";

export const inviteCodes = sqliteTable(
  "invite_codes",
  {
    id: uuidPrimaryKey(),
    code: text("code").notNull().unique(),
    note: text("note"),
    expiresAt: timestampColumn("expires_at").notNull(),
    revokedAt: timestampColumn("revoked_at"),
    usedAt: timestampColumn("used_at"),
    usedByUserId: uuidColumn("used_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdById: uuidColumn("created_by_id").references(() => users.id, { onDelete: "set null" }),
    /** Lớp học tự động xếp cho Student đăng ký bằng mã này (tùy chọn). */
    classId: uuidColumn("class_id").references(() => classes.id, { onDelete: "set null" }),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [index("idx_invite_codes_created_at").on(table.createdAt)],
);

export type TInviteCode = InferSelectModel<typeof inviteCodes>;
export type TNewInviteCode = InferInsertModel<typeof inviteCodes>;
