import { type Static, t } from "elysia";

export const SyncAnswerItemSchema = t.Object({
  subItemId: t.String({ format: "uuid" }),
  selectedAnswer: t.Nullable(t.String({ maxLength: 2000 })),
  isFlagged: t.Optional(t.Boolean()),
});

export const SyncAnswersBodySchema = t.Object({
  answers: t.Array(SyncAnswerItemSchema, { maxItems: 500 }),
});

export const SubmitAttemptResponseSchema = t.Object({
  attemptId: t.String(),
  score: t.String(),
  totalQuestionsAnswered: t.Number(),
  submittedAt: t.String(),
  status: t.String(),
  message: t.String(),
});

export const AttemptSectionResultSchema = t.Object({
  sectionId: t.String(),
  title: t.String(),
  correctCount: t.Number(),
  totalSubItems: t.Number(),
});

export const CertificateSchema = t.Object({
  certCode: t.String(),
  quizId: t.String(),
  quizTitle: t.String(),
  studentName: t.String(),
  score: t.String(),
  totalPoints: t.String(),
  submittedAt: t.String(),
});

export type TCertificate = Static<typeof CertificateSchema>;

export const AttemptResultSchema = t.Object({
  attemptId: t.String(),
  quizId: t.String(),
  quizTitle: t.String(),
  studentName: t.String(),
  studentCode: t.Nullable(t.String()),
  score: t.String(),
  totalPoints: t.String(),
  totalAnswered: t.Number(),
  totalSubItems: t.Number(),
  startedAt: t.String(),
  submittedAt: t.String(),
  durationMinutes: t.Number(),
  timeSpentSeconds: t.Number(),
  showScoreImmediately: t.Optional(t.Boolean()),
  allowAnswerReview: t.Boolean(),
  sections: t.Array(AttemptSectionResultSchema),
});

export const StudentExamListItemSchema = t.Object({
  id: t.String(),
  code: t.String(),
  title: t.String(),
  description: t.Nullable(t.String()),
  durationMinutes: t.Number(),
  totalPoints: t.String(),
  totalQuestions: t.Number(),
  totalSubItems: t.Number(),
  attemptStatus: t.Union([
    t.Literal("not_started"),
    t.Literal("in_progress"),
    t.Literal("submitted"),
  ]),
  attemptId: t.Nullable(t.String()),
  score: t.Nullable(t.String()),
  submittedAt: t.Nullable(t.String()),
  maxAttempts: t.Nullable(t.Number()),
  attemptCount: t.Number(),
  canTakeExam: t.Boolean(),
  cooldownRemainingSeconds: t.Number(),
  remainingSeconds: t.Nullable(t.Number()),
  displayScore: t.Nullable(t.String()),
  allowAnswerReview: t.Boolean(),
});

export const StudentExamListResponseSchema = t.Object({
  items: t.Array(StudentExamListItemSchema),
  total: t.Number(),
  page: t.Number(),
  limit: t.Number(),
});

export type TSyncAnswerItem = Static<typeof SyncAnswerItemSchema>;
export type TSyncAnswersBody = Static<typeof SyncAnswersBodySchema>;
export type TSubmitAttemptResponse = Static<typeof SubmitAttemptResponseSchema>;
export type TAttemptResult = Static<typeof AttemptResultSchema>;
export type TStudentExamListItem = Static<typeof StudentExamListItemSchema>;
export type TStudentExamListResponse = Static<typeof StudentExamListResponseSchema>;

export const AttemptReviewSubItemSchema = t.Object({
  subItemId: t.String(),
  label: t.String(),
  content: t.String(),
  options: t.Nullable(t.Array(t.String())),
  selectedAnswer: t.Nullable(t.String()),
  correctAnswer: t.Nullable(t.String()),
  acceptableAnswers: t.Nullable(t.Array(t.String())),
  explanation: t.Nullable(t.String()),
  isCorrect: t.Nullable(t.Boolean()),
  pointsEarned: t.Nullable(t.String()),
  /** Null ở dạng Đúng/Sai: điểm tính theo cả câu, xem `points` của câu hỏi. */
  points: t.Nullable(t.String()),
  isFlagged: t.Boolean(),
});

export const AttemptReviewQuestionSchema = t.Object({
  questionId: t.String(),
  contextContent: t.String(),
  imageUrl: t.Nullable(t.String()),
  points: t.Object({ earned: t.String(), max: t.String() }),
  subItems: t.Array(AttemptReviewSubItemSchema),
});

export const AttemptReviewSectionSchema = t.Object({
  sectionId: t.String(),
  sectionType: t.String(),
  title: t.String(),
  questions: t.Array(AttemptReviewQuestionSchema),
});

export const AttemptReviewSchema = t.Object({
  attemptId: t.String(),
  quizId: t.String(),
  quizTitle: t.String(),
  viewer: t.Union([t.Literal("owner"), t.Literal("staff")]),
  student: t.Object({
    id: t.String(),
    fullName: t.String(),
    studentCode: t.Nullable(t.String()),
  }),
  score: t.Nullable(t.String()),
  totalPoints: t.String(),
  submittedAt: t.String(),
  sections: t.Array(AttemptReviewSectionSchema),
});

export type TAttemptReviewSubItem = Static<typeof AttemptReviewSubItemSchema>;
export type TAttemptReview = Static<typeof AttemptReviewSchema>;

export type TAttemptReviewViewer = {
  id: string;
  role: "student" | "teacher" | "admin";
};
