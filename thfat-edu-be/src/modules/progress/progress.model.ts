import { t } from "elysia";

export const PROGRESS_SECTION_TYPES = [
  "true_false",
  "group_mcq",
  "matching",
  "short_answer",
] as const;

export const ProgressPartSchema = t.Object({
  sectionType: t.Union([
    t.Literal("true_false"),
    t.Literal("group_mcq"),
    t.Literal("matching"),
    t.Literal("short_answer"),
  ]),
  earned: t.Number(),
  max: t.Number(),
});

export const ProgressTrendItemSchema = t.Object({
  quizId: t.String(),
  code: t.String(),
  title: t.String(),
  attemptId: t.String(),
  submittedAt: t.String(),
  /** False khi Exam Policy chưa cho công bố điểm: `score` là null và `parts` rỗng. */
  scoreVisible: t.Boolean(),
  allowAnswerReview: t.Boolean(),
  score: t.Nullable(t.Number()),
  totalPoints: t.Number(),
  parts: t.Array(ProgressPartSchema),
});

export const ProgressActivitySchema = t.Object({
  /** Thứ 2 của tuần đầu tiên, định dạng YYYY-MM-DD theo giờ Việt Nam. */
  startDate: t.String(),
  /** Mỗi phần tử là một tuần gồm 7 ngày (thứ 2 → chủ nhật); giá trị là số lượt nộp trong ngày. */
  weeks: t.Array(t.Array(t.Integer())),
});

export const ProgressSummarySchema = t.Object({
  examCount: t.Integer(),
  activeDays: t.Integer(),
});

export const ProgressResponseSchema = t.Object({
  activity: ProgressActivitySchema,
  /** Cũ → mới. */
  trend: t.Array(ProgressTrendItemSchema),
  summary: ProgressSummarySchema,
});

export type TProgressPart = typeof ProgressPartSchema.static;
export type TProgressTrendItem = typeof ProgressTrendItemSchema.static;
export type TProgressActivity = typeof ProgressActivitySchema.static;
export type TProgressSummary = typeof ProgressSummarySchema.static;
export type TProgressResponse = typeof ProgressResponseSchema.static;
