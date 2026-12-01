import { describe, expect, it } from "bun:test";

import { Elysia } from "elysia";

import { errorHandlerPlugin } from "../../middlewares/error-handler";
import { bearer, createMockAuthService } from "../auth/auth.test-utils";
import { leaderboardRoutes } from "./leaderboard.routes";
import { type LeaderboardService } from "./leaderboard.service";

describe("leaderboard.routes", () => {
  let capturedQuizId: string | null = null;
  let capturedQuizUserId: string | undefined = undefined;
  let capturedListQuery: unknown = null;

  const mockLeaderboardService = {
    listQuizzes: async (query: unknown) => {
      capturedListQuery = query;

      return {
        items: [{ id: "q1", code: "VSAT01", title: "Đề 1", participantCount: 3 }],
        total: 1,
        page: 1,
        limit: 50,
      };
    },
    getQuizLeaderboard: async (quizId: string, _query: unknown, currentUserId?: string) => {
      capturedQuizId = quizId;
      capturedQuizUserId = currentUserId;

      return {
        items: [],
        total: 0,
        page: 1,
        limit: 20,
        myRank: null,
      };
    },
  } as unknown as LeaderboardService;

  const testApp = new Elysia()
    .use(errorHandlerPlugin)
    .decorate("authService", createMockAuthService())
    .decorate("leaderboardService", mockLeaderboardService)
    .use(leaderboardRoutes);

  it("GET /leaderboard/quizzes lists quizzes", async () => {
    const res = await testApp.handle(new Request("http://localhost/leaderboard/quizzes?limit=20"));
    expect(res.status).toBe(200);

    const data = (await res.json()) as { items: Array<{ code: string }>; total: number };
    expect(data.total).toBe(1);
    expect(data.items[0]?.code).toBe("VSAT01");
    expect(capturedListQuery).toMatchObject({ page: 1, limit: 20 });
  });

  it("GET /leaderboard/quizzes/:quizId resolves current user from session and ignores x-user-id", async () => {
    const quizId = "22222222-2222-4222-a222-222222222222";
    const res = await testApp.handle(
      new Request(`http://localhost/leaderboard/quizzes/${quizId}`, {
        headers: { ...bearer("student"), "x-user-id": "spoofed-id" },
      }),
    );
    expect(res.status).toBe(200);
    expect(capturedQuizUserId).toBe("student-uuid");
  });

  it("GET /leaderboard (global) no longer exists", async () => {
    const res = await testApp.handle(new Request("http://localhost/leaderboard"));
    expect(res.status).toBe(404);
  });

  it("GET /leaderboard/quizzes/:quizId returns quiz-specific leaderboard", async () => {
    const quizId = "22222222-2222-4222-a222-222222222222";
    const res = await testApp.handle(new Request(`http://localhost/leaderboard/quizzes/${quizId}`));
    expect(res.status).toBe(200);

    const data = (await res.json()) as { total: number };
    expect(data.total).toBe(0);
    expect(capturedQuizId).toBe(quizId);
  });

  it("GET /leaderboard/quizzes/:quizId treats x-user-id alone as Guest", async () => {
    const quizId = "22222222-2222-4222-a222-222222222222";
    const res = await testApp.handle(
      new Request(`http://localhost/leaderboard/quizzes/${quizId}`, {
        headers: { "x-user-id": "user-uuid-456" },
      }),
    );
    expect(res.status).toBe(200);
    expect(capturedQuizUserId).toBeUndefined();
  });
});
