import { describe, expect, it } from "bun:test";

import { Elysia } from "elysia";

import { errorHandlerPlugin } from "../../middlewares/error-handler";
import { bearer, createMockAuthService } from "../auth/auth.test-utils";
import { progressRoutes } from "./progress.routes";
import { type ProgressService } from "./progress.service";

describe("progress.routes", () => {
  const requestedUserIds: string[] = [];
  const mockProgressService = {
    getProgress: async ({ userId }: { userId: string }) => {
      requestedUserIds.push(userId);

      return {
        activity: { startDate: "2026-06-08", weeks: [[0, 0, 0, 0, 0, 0, 0]] },
        trend: [],
        summary: { examCount: 0, activeDays: 0 },
      };
    },
  } as unknown as ProgressService;

  const testApp = new Elysia()
    .use(errorHandlerPlugin)
    .decorate("authService", createMockAuthService())
    .decorate("progressService", mockProgressService)
    .use(progressRoutes);

  it("GET /me/progress returns 401 for a guest", async () => {
    const response = await testApp.handle(new Request("http://localhost/me/progress"));

    expect(response.status).toBe(401);
  });

  it("GET /me/progress returns 403 for a non-student", async () => {
    const response = await testApp.handle(
      new Request("http://localhost/me/progress", { headers: bearer("teacher") }),
    );

    expect(response.status).toBe(403);
  });

  it("GET /me/progress returns the progress of the logged-in student only", async () => {
    const response = await testApp.handle(
      new Request("http://localhost/me/progress?userId=someone-else", {
        headers: bearer("student"),
      }),
    );

    expect(response.status).toBe(200);
    const body = (await response.json()) as { summary: { examCount: number } };
    expect(body.summary.examCount).toBe(0);
    expect(requestedUserIds).toHaveLength(1);
    expect(requestedUserIds[0]).not.toBe("someone-else");
  });
});
