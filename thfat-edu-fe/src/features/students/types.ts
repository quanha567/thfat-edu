export type TStudentAttemptStatus = "in_progress" | "submitted" | "abandoned";

export type TStudentAttempt = {
  attemptId: string;
  quizId: string;
  code: string;
  title: string;
  status: TStudentAttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  /** Null khi lượt chưa nộp. */
  durationSeconds: number | null;
  totalAnswered: number;
  score: number | null;
  totalPoints: number;
};

export type TStudentAttemptsResponse = {
  items: TStudentAttempt[];
  total: number;
  page: number;
  limit: number;
};

export type TStudentAttemptsParams = {
  studentId: string;
  page: number;
  limit: number;
  search: string;
};
