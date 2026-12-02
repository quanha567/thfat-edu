import { type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { createdAtColumn, timestampColumn, uuidColumn, uuidPrimaryKey } from "../columns";
import { users } from "./users";

export const sessions = sqliteTable(
  "sessions",
  {
    id: uuidPrimaryKey(),
    userId: uuidColumn("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sessionToken: text("session_token").notNull().unique(),
    userAgent: text("user_agent"),
    ipAddress: text("ip_address"),
    expiresAt: timestampColumn("expires_at").notNull(),
    createdAt: createdAtColumn(),
  },
  (table) => [
    index("idx_sessions_user_id").on(table.userId),
    index("idx_sessions_expires_at").on(table.expiresAt),
  ],
);

export type TSession = InferSelectModel<typeof sessions>;
export type TNewSession = InferInsertModel<typeof sessions>;
