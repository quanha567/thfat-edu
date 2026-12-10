import { type InferInsertModel, type InferSelectModel, relations } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import {
  booleanColumn,
  createdAtColumn,
  decimalColumn,
  enumCheck,
  enumType,
  jsonColumn,
  timestampColumn,
  updatedAtColumn,
  uuidColumn,
  uuidPrimaryKey,
} from "../columns";
import { users } from "./users";

export const quizStatusEnum = enumType("quiz_status", ["draft", "published", "archived"]);

export const sectionTypeEnum = enumType("section_type", [
  "true_false",
  "group_mcq",
  "matching",
  "short_answer",
]);

/** Bộ đếm mã đề (VSAT-0001…), thay cho sequence `quiz_code_seq` của Postgres. Luôn chỉ có dòng id = 1. */
export const quizCodeCounters = sqliteTable("quiz_code_counters", {
  id: integer("id").primaryKey(),
  lastValue: integer("last_value").notNull().default(0),
});

export const quizzes = sqliteTable(
  "quizzes",
  {
    id: uuidPrimaryKey(),
    code: text("code").notNull().unique(),
    title: text("title").notNull(),
    description: text("description"),
    durationMinutes: integer("duration_minutes").default(50).notNull(),
    totalPoints: decimalColumn("total_points", 2).default("150.00").notNull(),
    status: quizStatusEnum("status").default("draft").notNull(),
    pdfUrl: text("pdf_url"),
    maxAttempts: integer("max_attempts"),
    scorePolicy: text("score_policy"),
    cooldownMinutes: integer("cooldown_minutes"),
    showScoreImmediately: booleanColumn("show_score_immediately"),
    allowAnswerReview: booleanColumn("allow_answer_review").default(false).notNull(),
    createdBy: uuidColumn("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
    deletedAt: timestampColumn("deleted_at"),
  },
  (table) => [
    enumCheck({
      name: "ck_quizzes_status",
      column: table.status,
      values: quizStatusEnum.enumValues,
    }),
  ],
);

export const quizSections = sqliteTable(
  "quiz_sections",
  {
    id: uuidPrimaryKey(),
    quizId: uuidColumn("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    sectionType: sectionTypeEnum("section_type").notNull(),
    title: text("title").notNull(),
    orderIndex: integer("order_index").default(0).notNull(),
    createdAt: createdAtColumn(),
  },
  (table) => [
    index("idx_quiz_sections_quiz_id").on(table.quizId),
    enumCheck({
      name: "ck_quiz_sections_section_type",
      column: table.sectionType,
      values: sectionTypeEnum.enumValues,
    }),
  ],
);

export const quizQuestions = sqliteTable(
  "quiz_questions",
  {
    id: uuidPrimaryKey(),
    sectionId: uuidColumn("section_id")
      .notNull()
      .references(() => quizSections.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").default(0).notNull(),
    contextContent: text("context_content").notNull(),
    imageUrl: text("image_url"),
    createdAt: createdAtColumn(),
  },
  (table) => [index("idx_quiz_questions_section_id").on(table.sectionId)],
);

export const quizSubItems = sqliteTable(
  "quiz_sub_items",
  {
    id: uuidPrimaryKey(),
    questionId: uuidColumn("question_id")
      .notNull()
      .references(() => quizQuestions.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").default(0).notNull(),
    label: text("label").notNull(),
    content: text("content").notNull(),
    options: jsonColumn<string[]>("options"),
    correctAnswer: text("correct_answer"),
    acceptableAnswers: jsonColumn<string[]>("acceptable_answers"),
    points: decimalColumn("points", 2).default("1.50").notNull(),
    explanation: text("explanation"),
    createdAt: createdAtColumn(),
  },
  (table) => [index("idx_quiz_sub_items_question_id").on(table.questionId)],
);

export const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  author: one(users, {
    fields: [quizzes.createdBy],
    references: [users.id],
  }),
  sections: many(quizSections),
}));

export const quizSectionsRelations = relations(quizSections, ({ one, many }) => ({
  quiz: one(quizzes, {
    fields: [quizSections.quizId],
    references: [quizzes.id],
  }),
  questions: many(quizQuestions),
}));

export const quizQuestionsRelations = relations(quizQuestions, ({ one, many }) => ({
  section: one(quizSections, {
    fields: [quizQuestions.sectionId],
    references: [quizSections.id],
  }),
  subItems: many(quizSubItems),
}));

export const quizSubItemsRelations = relations(quizSubItems, ({ one }) => ({
  question: one(quizQuestions, {
    fields: [quizSubItems.questionId],
    references: [quizQuestions.id],
  }),
}));

export type TQuiz = InferSelectModel<typeof quizzes>;
export type TNewQuiz = InferInsertModel<typeof quizzes>;
export type TQuizStatus = (typeof quizStatusEnum.enumValues)[number];

export type TQuizSection = InferSelectModel<typeof quizSections>;
export type TNewQuizSection = InferInsertModel<typeof quizSections>;
export type TSectionType = (typeof sectionTypeEnum.enumValues)[number];

export type TQuizQuestion = InferSelectModel<typeof quizQuestions>;
export type TNewQuizQuestion = InferInsertModel<typeof quizQuestions>;

export type TQuizSubItem = InferSelectModel<typeof quizSubItems>;
export type TNewQuizSubItem = InferInsertModel<typeof quizSubItems>;
