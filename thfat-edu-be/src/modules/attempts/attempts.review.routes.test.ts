import { describe, expect, it } from "bun:test";

import { Elysia } from "elysia";

import { errorHandlerPlugin, ForbiddenError } from "../../middlewares/error-handler";
import { bearer, createMockAuthService } from "../auth/auth.test-utils";
import { attemptReviewRoutes } from "./attempts.routes";
import { type AttemptsService } from "./attempts.service";

const ATTEMPT_ID = "6f1c1f0e-2f4b-4c3e-9a55-2d1b8f7a1c10";

describe("attemptReviewRoutes", () => {
  const received: unknown[] = [];
  const mockAttemptsService = {
    getAttemptReview: async (options: { viewer: { role: string } }) => {
      received.push(options);

      if (options.viewer.role === "student") {
        throw new ForbiddenError("Đề thi này chưa mở xem đáp án.");
      }

      return {
        attemptId: ATTEMPT_ID,
        quizId: "quiz",
        quizTitle: "Đề",
        viewer: "staff",
        student: { id: "s", fullName: "HS", studentCode: null },
        score: "1.00",
        totalPoints: "150.00",
        submittedAt: new Date().toISOString(),
        sections: [],
      };
    },
  } as unknown as AttemptsService;

  const testApp = new Elysia()
    .use(errorHandlerPlugin)
    .decorate("authService", createMockAuthService())
    .decorate("attemptsService", mockAttemptsService)
    .use(attemptReviewRoutes);

  it("trả 401 khi chưa đăng nhập", async () => {
    const response = await testApp.handle(
      new Request(`http://localhost/attempts/${ATTEMPT_ID}/review`),
    );

    expect(response.status).toBe(401);
  });

  it("chuyển id người xem và vai trò vào service", async () => {
    received.length = 0;
    const response = await testApp.handle(
      new Request(`http://localhost/attempts/${ATTEMPT_ID}/review`, {
        headers: bearer("teacher"),
      }),
    );

    expect(response.status).toBe(200);
    expect(received[0]).toMatchObject({
      attemptId: ATTEMPT_ID,
      viewer: { id: "teacher-uuid", role: "teacher" },
    });
  });

  it("trả 403 theo RFC 7807 khi học sinh chưa được xem", async () => {
    const response = await testApp.handle(
      new Request(`http://localhost/attempts/${ATTEMPT_ID}/review`, {
        headers: bearer("student"),
      }),
    );

    expect(response.status).toBe(403);
    const body = (await response.json()) as { status: number; detail?: string };

    expect(body.status).toBe(403);
    expect(body.detail).toContain("chưa mở xem đáp án");
  });

  it("trả 422 khi attemptId không phải uuid", async () => {
    const response = await testApp.handle(
      new Request("http://localhost/attempts/not-a-uuid/review", { headers: bearer("admin") }),
    );

    expect(response.status).toBe(422);
  });
});
