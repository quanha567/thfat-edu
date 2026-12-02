import { type InferInsertModel, type InferSelectModel, relations } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";

import { jsonColumn, updatedAtColumn, uuidColumn } from "../columns";
import { users } from "./users";

export const systemSettings = sqliteTable("system_settings", {
  key: text("key").primaryKey(),
  value: jsonColumn<unknown>("value").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  updatedBy: uuidColumn("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: updatedAtColumn(),
});

export const systemSettingsRelations = relations(systemSettings, ({ one }) => ({
  updater: one(users, {
    fields: [systemSettings.updatedBy],
    references: [users.id],
  }),
}));

export type TSystemSetting = InferSelectModel<typeof systemSettings>;
export type TNewSystemSetting = InferInsertModel<typeof systemSettings>;
