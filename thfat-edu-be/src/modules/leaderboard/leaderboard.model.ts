import { t } from "elysia";

const baseLeaderboardQuerySchema = t.Object({
  page: t.Optional(t.Numeric({ default: 1, minimum: 1 })),
  limit: t.Optional(t.Numeric({ default: 10, minimum: 1, maximum: 50 })),
});

export const leaderboardQuerySchema = t
  .Transform(baseLeaderboardQuerySchema)
  .Decode((value) => ({
    page: value.page !== undefined ? Number(value.page) : 1,
    limit: value.limit !== undefined ? Number(value.limit) : 10,
  }))
  .Encode((value) => value);

const baseLeaderboardQuizzesQuerySchema = t.Object({
  page: t.Optional(t.Numeric({ default: 1, minimum: 1 })),
  limit: t.Optional(t.Numeric({ default: 100, minimum: 1, maximum: 100 })),
});

export const leaderboardQuizzesQuerySchema = t
  .Transform(baseLeaderboardQuizzesQuerySchema)
  .Decode((value) => ({
    page: value.page !== undefined ? Number(value.page) : 1,
    limit: value.limit !== undefined ? Number(value.limit) : 100,
  }))
  .Encode((value) => value);

export type TLeaderboardQuery = {
  page?: number;
  limit?: number;
};

export type TLeaderboardQuizzesQuery = {
  page?: number;
  limit?: number;
};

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

export type TLeaderboardQuizItem = {
  id: string;
  code: string;
  title: string;
  participantCount: number;
};

export type TLeaderboardQuizzesResponse = {
  items: TLeaderboardQuizItem[];
  total: number;
  page: number;
  limit: number;
};
