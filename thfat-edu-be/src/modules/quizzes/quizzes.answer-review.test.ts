import { describe, expect, it } from "bun:test";

import { Elysia } from "elysia";

import { errorHandlerPlugin } from "../../middlewares/error-handler";
import { bearer, createMockAuthService } from "../auth/auth.test-utils";
import { quizzesRoutes } from "./quizzes.routes";
import { type QuizzesService } from "./quizzes.service";

const QUIZ_ID = "6f1c1f0e-2f4b-4c3e-9a55-2d1b8f7a1c10";

describe("quizzes.routes - công tắc xem đáp án chỉ dành cho admin", () => {
  const calls: unknown[] = [];
  const mockQuizzesService = {
    createQuiz: async (input: unknown) => {
      calls.push(input);

      return { id: QUIZ_ID };
    },
    updateQuiz: async (_id: string, input: unknown) => {
      calls.push(input);

      return { id: QUIZ_ID };
    },
  } as unknown as QuizzesService;

  const testApp = new Elysia()
    .use(errorHandlerPlugin)
    .decorate("authService", createMockAuthService())
    .decorate("quizzesService", mockQuizzesService)
    .use(quizzesRoutes);

  function send(options: { role: "admin" | "teacher"; method: "POST" | "PUT"; body: unknown }) {
    const url = options.method === "POST" ? "/quizzes" : `/quizzes/${QUIZ_ID}`;

    return testApp.handle(
      new Request(`http://localhost${url}`, {
        method: options.method,
        headers: { ...bearer(options.role), "Content-Type": "application/json" },
        body: JSON.stringify(options.body),
      }),
    );
  }

  it("giáo viên gửi allowAnswerReview khi sửa đề bị 403", async () => {
    calls.length = 0;
    const response = await send({
      role: "teacher",
      method: "PUT",
      body: { allowAnswerReview: true },
    });

    expect(response.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("giáo viên gửi allowAnswerReview khi tạo đề bị 403", async () => {
    calls.length = 0;
    const response = await send({
      role: "teacher",
      method: "POST",
      body: { title: "Đề", allowAnswerReview: false },
    });

    expect(response.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  it("giáo viên sửa đề không kèm allowAnswerReview vẫn được", async () => {
    calls.length = 0;
    const response = await send({ role: "teacher", method: "PUT", body: { title: "Tên mới" } });

    expect(response.status).toBe(200);
    expect(calls).toHaveLength(1);
  });

  it("admin bật xem đáp án khi sửa đề", async () => {
    calls.length = 0;
    const response = await send({
      role: "admin",
      method: "PUT",
      body: { allowAnswerReview: true },
    });

    expect(response.status).toBe(200);
    expect(calls[0]).toMatchObject({ allowAnswerReview: true });
  });
});
