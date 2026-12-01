import { describe, expect, it } from "bun:test";

import { LeaderboardService } from "./leaderboard.service";

function createMockDb(options: { rows: unknown[]; count: string }) {
  const queries: string[] = [];

  return {
    queries,
    db: {
      execute: async (queryObj: unknown) => {
        const sqlText = JSON.stringify(queryObj);
        queries.push(sqlText);
        if (sqlText.includes("COUNT(*)")) {
          return [{ count: options.count }];
        }

        return options.rows;
      },
    },
  };
}

describe("LeaderboardService", () => {
  describe("getQuizLeaderboard", () => {
    const row = {
      rank: "1",
      user_id: "user-1",
      full_name: "Nguyen Van A",
      avatar_url: null,
      school_name: "THPT Chuyen",
      total_score: "10.00",
      total_duration_seconds: 600,
    };

    it("returns paginated quiz leaderboard items", async () => {
      const { db } = createMockDb({ rows: [row], count: "1" });
      const service = new LeaderboardService(db as never);
      const res = await service.getQuizLeaderboard("quiz-uuid-1", { page: 1, limit: 10 });

      expect(res.total).toBe(1);
      expect(res.page).toBe(1);
      expect(res.limit).toBe(10);
      expect(res.items[0]?.rank).toBe(1);
      expect(res.items[0]?.totalScore).toBe(10);
      expect(res.items[0]?.totalDurationSeconds).toBe(600);
      expect(res.myRank).toBeNull();
    });

    it("fetches myRank only when currentUserId is provided", async () => {
      const { db, queries } = createMockDb({ rows: [row], count: "1" });
      const service = new LeaderboardService(db as never);

      await service.getQuizLeaderboard("quiz-uuid-1", {});
      expect(queries.length).toBe(2);

      const res = await service.getQuizLeaderboard("quiz-uuid-1", {}, "user-1");
      expect(res.myRank?.userId).toBe("user-1");
    });

    it("ranks students only, with a stable tie-break, over eligible quizzes", async () => {
      const { db, queries } = createMockDb({ rows: [], count: "0" });
      const service = new LeaderboardService(db as never);
      await service.getQuizLeaderboard("quiz-uuid-1", {});
      const sqlText = queries.join(" ");

      expect(sqlText).toContain("ROW_NUMBER()");
      expect(sqlText).toContain("u.role = 'student'");
      expect(sqlText).toContain("deleted_at IS NULL");
      expect(sqlText).toContain("'published', 'archived'");
      expect(sqlText).toContain("total_answered > 0");
      expect(sqlText).toContain("ba.submitted_at ASC");
      expect(sqlText).not.toContain("DENSE_RANK");
    });

    it("clamps page size to 50", async () => {
      const { db } = createMockDb({ rows: [], count: "0" });
      const service = new LeaderboardService(db as never);
      const res = await service.getQuizLeaderboard("quiz-uuid-1", { page: 0, limit: 999 });

      expect(res.page).toBe(1);
      expect(res.limit).toBe(50);
    });
  });

  describe("listQuizzes", () => {
    it("maps quiz rows with participant counts", async () => {
      const { db } = createMockDb({
        rows: [{ id: "q1", code: "VSAT01", title: "Đề 1", participant_count: "12" }],
        count: "1",
      });
      const service = new LeaderboardService(db as never);
      const res = await service.listQuizzes({});

      expect(res.total).toBe(1);
      expect(res.items).toEqual([
        { id: "q1", code: "VSAT01", title: "Đề 1", participantCount: 12 },
      ]);
    });

    it("only lists eligible quizzes with real participants", async () => {
      const { db, queries } = createMockDb({ rows: [], count: "0" });
      const service = new LeaderboardService(db as never);
      await service.listQuizzes({});
      const sqlText = queries.join(" ");

      expect(sqlText).toContain("'published', 'archived'");
      expect(sqlText).toContain("deleted_at IS NULL");
      expect(sqlText).toContain("u.role = 'student'");
      expect(sqlText).toContain("total_answered > 0");
    });

    it("orders newest first", async () => {
      const { db, queries } = createMockDb({ rows: [], count: "0" });
      const service = new LeaderboardService(db as never);
      await service.listQuizzes({});

      expect(queries.join(" ")).toContain("ORDER BY created_at DESC");
    });
  });
});
