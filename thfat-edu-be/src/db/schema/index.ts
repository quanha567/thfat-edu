import { relations } from "drizzle-orm";

import { articles } from "./articles";
import { studentProfiles, teacherProfiles } from "./profiles";
import { sessions } from "./sessions";
import { users } from "./users";

export * from "./users";
export * from "./profiles";
export * from "./sessions";
export * from "./quizzes";
export * from "./attempts";
export * from "./settings";
export * from "./articles";
export * from "./invite-codes";
export * from "./classes";

export const usersRelations = relations(users, ({ one, many }) => ({
  studentProfile: one(studentProfiles, {
    fields: [users.id],
    references: [studentProfiles.userId],
  }),
  teacherProfile: one(teacherProfiles, {
    fields: [users.id],
    references: [teacherProfiles.userId],
  }),
  sessions: many(sessions),
  articles: many(articles),
}));

export const studentProfilesRelations = relations(studentProfiles, ({ one }) => ({
  user: one(users, {
    fields: [studentProfiles.userId],
    references: [users.id],
  }),
}));

export const teacherProfilesRelations = relations(teacherProfiles, ({ one }) => ({
  user: one(users, {
    fields: [teacherProfiles.userId],
    references: [users.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));
