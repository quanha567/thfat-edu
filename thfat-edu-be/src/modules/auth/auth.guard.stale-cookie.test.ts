import { expect, it } from "bun:test";

import { Elysia } from "elysia";

import { errorHandlerPlugin, UnauthorizedError } from "../../middlewares/error-handler";
import { requireAuth } from "./auth.guard";
import type { AuthService } from "./auth.service";

it("clears stale session cookies on 401", async () => {
  const authService = {
    getCurrentUser: async () => {
      throw new UnauthorizedError("x");
    },
  } as unknown as AuthService;
  const app = new Elysia()
    .use(errorHandlerPlugin)
    .decorate("authService", authService)
    .use(requireAuth())
    .get("/me", () => "ok");
  const res = await app.handle(
    new Request("http://localhost/me", { headers: { cookie: "session_token=abc; has_session=1" } }),
  );

  expect(res.status).toBe(401);
  const setCookie = res.headers.getSetCookie().join("|");

  expect(setCookie).toContain("session_token=;");
});
