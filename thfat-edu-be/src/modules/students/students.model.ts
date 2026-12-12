import { type Static, t } from "elysia";

export const ListStudentAttemptsQuerySchema = t.Object({
  page: t.Optional(t.Numeric({ default: 1, minimum: 1 })),
  limit: t.Optional(t.Numeric({ default: 10, minimum: 1, maximum: 100 })),
  /** Khớp mã đề hoặc tên đề. */
  search: t.Optional(t.String()),
});
export type TListStudentAttemptsQuery = Static<typeof ListStudentAttemptsQuerySchema>;

export const StudentAttemptSchema = t.Object({
  attemptId: t.String(),
  quizId: t.String(),
  code: t.String(),
  title: t.String(),
  status: t.Union([t.Literal("in_progress"), t.Literal("submitted"), t.Literal("abandoned")]),
  startedAt: t.String(),
  submittedAt: t.Nullable(t.String()),
  /** Null khi lượt chưa nộp. */
  durationSeconds: t.Nullable(t.Integer()),
  totalAnswered: t.Integer(),
  score: t.Nullable(t.Number()),
  totalPoints: t.Number(),
});
export type TStudentAttempt = Static<typeof StudentAttemptSchema>;

export const PaginatedStudentAttemptsSchema = t.Object({
  items: t.Array(StudentAttemptSchema),
  total: t.Number(),
  page: t.Number(),
  limit: t.Number(),
});
export type TPaginatedStudentAttempts = Static<typeof PaginatedStudentAttemptsSchema>;
