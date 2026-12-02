import { type InferInsertModel, type InferSelectModel, relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import {
  booleanColumn,
  createdAtColumn,
  decimalColumn,
  enumCheck,
  enumType,
  timestampColumn,
  updatedAtColumn,
  uuidColumn,
  uuidPrimaryKey,
} from "../columns";
import { quizSubItems, quizzes } from "./quizzes";
import { users } from "./users";

export const attemptStatusEnum = enumType("attempt_status", [
  "in_progress",
  "submitted",
  "abandoned",
]);

export const examAttempts = sqliteTable(
  "exam_attempts",
  {
    id: uuidPrimaryKey(),
    quizId: uuidColumn("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    userId: uuidColumn("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startedAt: createdAtColumn("started_at"),
    submittedAt: timestampColumn("submitted_at"),
    status: attemptStatusEnum("status").default("in_progress").notNull(),
    score: decimalColumn("score", 2),
    totalAnswered: integer("total_answered").default(0).notNull(),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    index("idx_exam_attempts_quiz_user").on(table.quizId, table.userId),
    index("idx_exam_attempts_user_id").on(table.userId),
    uniqueIndex("uq_exam_attempts_one_in_progress")
      .on(table.quizId, table.userId)
      .where(sql`${table.status} = 'in_progress'`),
    enumCheck({
      name: "ck_exam_attempts_status",
      column: table.status,
      values: attemptStatusEnum.enumValues,
    }),
  ],
);

export const examAnswers = sqliteTable(
  "exam_answers",
  {
    id: uuidPrimaryKey(),
    attemptId: uuidColumn("attempt_id")
      .notNull()
      .references(() => examAttempts.id, { onDelete: "cascade" }),
    subItemId: uuidColumn("sub_item_id")
      .notNull()
      .references(() => quizSubItems.id, { onDelete: "cascade" }),
    selectedAnswer: text("selected_answer"),
    isCorrect: booleanColumn("is_correct"),
    pointsEarned: decimalColumn("points_earned", 2).default("0.00"),
    isFlagged: booleanColumn("is_flagged").default(false).notNull(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex("uq_exam_answers_attempt_sub_item").on(table.attemptId, table.subItemId),
    index("idx_exam_answers_sub_item_id").on(table.subItemId),
  ],
);

export const examAttemptsRelations = relations(examAttempts, ({ one, many }) => ({
  quiz: one(quizzes, {
    fields: [examAttempts.quizId],
    references: [quizzes.id],
  }),
  user: one(users, {
    fields: [examAttempts.userId],
    references: [users.id],
  }),
  answers: many(examAnswers),
}));

export const examAnswersRelations = relations(examAnswers, ({ one }) => ({
  attempt: one(examAttempts, {
    fields: [examAnswers.attemptId],
    references: [examAttempts.id],
  }),
  subItem: one(quizSubItems, {
    fields: [examAnswers.subItemId],
    references: [quizSubItems.id],
  }),
}));

export type TExamAttempt = InferSelectModel<typeof examAttempts>;
export type TNewExamAttempt = InferInsertModel<typeof examAttempts>;
export type TAttemptStatus = (typeof attemptStatusEnum.enumValues)[number];

export type TExamAnswer = InferSelectModel<typeof examAnswers>;
export type TNewExamAnswer = InferInsertModel<typeof examAnswers>;
