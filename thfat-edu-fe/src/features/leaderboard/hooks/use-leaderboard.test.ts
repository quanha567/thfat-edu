import { queryKeys } from "@/lib/query-keys";
import { describe, expect, it } from "vitest";

import { LEADERBOARD_PAGE_SIZE, PODIUM_COLORS } from "../constants/leaderboard.constants";
import { useLeaderboard } from "./use-leaderboard";
import { useLeaderboardQuizzes } from "./use-leaderboard-quizzes";

describe("leaderboard constants, query keys & hooks", () => {
  it("defines styling configs for top 3 podium places", () => {
    expect(PODIUM_COLORS[1].border).toBeDefined();
    expect(PODIUM_COLORS[2].border).toBeDefined();
    expect(PODIUM_COLORS[3].border).toBeDefined();
  });

  it("uses 10 rows per page", () => {
    expect(LEADERBOARD_PAGE_SIZE).toBe(10);
  });

  it("constructs correct query keys for quiz list and per-quiz leaderboards", () => {
    expect(queryKeys.leaderboard.all).toEqual(["leaderboard"]);
    expect(queryKeys.leaderboard.quizzes({ limit: 100 })).toEqual([
      "leaderboard",
      "quizzes",
      { limit: 100 },
    ]);
    expect(queryKeys.leaderboard.quiz("quiz-1", { page: 1, limit: 10 })).toEqual([
      "leaderboard",
      "quiz",
      "quiz-1",
      { page: 1, limit: 10 },
    ]);
  });

  it("exports the hooks", () => {
    expect(typeof useLeaderboard).toBe("function");
    expect(typeof useLeaderboardQuizzes).toBe("function");
  });
});
