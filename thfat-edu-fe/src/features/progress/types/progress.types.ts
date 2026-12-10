export type TProgressSectionType = "true_false" | "group_mcq" | "matching" | "short_answer";

export type TProgressPart = {
  sectionType: TProgressSectionType;
  earned: number;
  max: number;
};

export type TProgressTrendItem = {
  quizId: string;
  code: string;
  title: string;
  attemptId: string;
  submittedAt: string;
  /** False khi đề chưa công bố điểm: `score` là null và `parts` rỗng. */
  scoreVisible: boolean;
  allowAnswerReview: boolean;
  score: number | null;
  totalPoints: number;
  parts: TProgressPart[];
};

export type TProgressResponse = {
  activity: {
    /** Thứ 2 của tuần đầu tiên (YYYY-MM-DD, giờ Việt Nam). */
    startDate: string;
    weeks: number[][];
  };
  /** Cũ → mới. */
  trend: TProgressTrendItem[];
  summary: { examCount: number; activeDays: number };
};
