export type TLeaderboardItem = {
  rank: number;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  gender?: "male" | "female" | "other" | null;
  schoolName: string | null;
  totalScore: number;
  totalDurationSeconds: number;
};

export type TLeaderboardResponse = {
  items: TLeaderboardItem[];
  total: number;
  page: number;
  limit: number;
  myRank: TLeaderboardItem | null;
};

export type TLeaderboardParams = {
  quizId?: string;
  page?: number;
  limit?: number;
};

export type TLeaderboardQuiz = {
  id: string;
  code: string;
  title: string;
  participantCount: number;
};

export type TLeaderboardQuizzesResponse = {
  items: TLeaderboardQuiz[];
  total: number;
  page: number;
  limit: number;
};
