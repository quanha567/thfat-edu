import { Elysia } from "elysia";

import { requireAuth } from "../auth/auth.guard";
import { AuthService } from "../auth/auth.service";
import { ProgressResponseSchema } from "./progress.model";
import { ProgressService } from "./progress.service";

export const progressRoutes = new Elysia({ prefix: "/me" })
  .decorate("progressService", new ProgressService())
  .decorate("authService", new AuthService())
  .use(
    requireAuth({
      roles: ["student"],
      unauthorizedMessage: "Vui lòng đăng nhập để xem tiến trình luyện đề.",
      forbiddenMessage: "Chỉ học sinh mới có tiến trình luyện đề.",
    }),
  )
  .get(
    "/progress",
    async ({ progressService, currentUser }) => {
      return progressService.getProgress({ userId: currentUser.id });
    },
    {
      response: ProgressResponseSchema,
      detail: {
        tags: ["Progress"],
        summary: "Tiến trình luyện đề của học sinh đang đăng nhập",
      },
    },
  );
