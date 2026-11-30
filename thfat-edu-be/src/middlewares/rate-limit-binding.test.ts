import { describe, expect, it, mock } from "bun:test";

import { Elysia } from "elysia";

import type { Database } from "../db";
import {
  runWithWorkerContext,
  type TRateLimiterBinding,
  type TWorkerContext,
} from "../runtime/worker-context";
import { rateLimitPlugin } from "./rate-limit";

function buildApp() {
  return new Elysia()
    .use(rateLimitPlugin({ enabled: true, rules: { read: { limit: 1, windowMs: 60_000 } } }))
    .get("/articles", () => ({ ok: true }))
    .post("/auth/login", () => ({ ok: true }));
}

function createLimiter(success: boolean) {
  return mock(async (_options: { key: string }) => ({ success }));
}

function createContext(rateLimiters: TWorkerContext["rateLimiters"]): TWorkerContext {
  return { db: {} as Database, rateLimiters };
}

function request(path: string, method = "GET"): Request {
  return new Request(`http://localhost${path}`, {
    method,
    headers: { "cf-connecting-ip": "9.9.9.9" },
  });
}

function asBinding(limiter: ReturnType<typeof createLimiter>): TRateLimiterBinding {
  return { limit: limiter };
}

describe("rate limit with Cloudflare binding", () => {
  it("asks the binding for the matching bucket using the client IP as key", async () => {
    const read = createLimiter(true);
    const login = createLimiter(true);
    const app = buildApp();

    const response = await runWithWorkerContext(
      createContext({ read: asBinding(read), login: asBinding(login) }),
      () => app.handle(request("/articles")),
    );

    expect(response.status).toBe(200);
    expect(read).toHaveBeenCalledTimes(1);
    expect(read.mock.calls[0]?.[0]).toEqual({ key: "ip:9.9.9.9" });
    expect(login).not.toHaveBeenCalled();
  });

  it("uses the login bucket for POST /auth/login", async () => {
    const read = createLimiter(true);
    const login = createLimiter(true);
    const app = buildApp();

    await runWithWorkerContext(
      createContext({ read: asBinding(read), login: asBinding(login) }),
      () => app.handle(request("/auth/login", "POST")),
    );

    expect(login).toHaveBeenCalledTimes(1);
    expect(read).not.toHaveBeenCalled();
  });

  it("returns 429 RFC 7807 with Retry-After when the binding denies the request", async () => {
    const app = buildApp();

    const response = await runWithWorkerContext(
      createContext({ read: asBinding(createLimiter(false)) }),
      () => app.handle(request("/articles")),
    );
    const body = (await response.json()) as { type: string; title: string; status: number };

    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(body).toMatchObject({ type: "about:blank", title: "Too Many Requests", status: 429 });
  });

  it("falls back to the in-memory limiter when the bucket has no binding", async () => {
    const app = buildApp();
    const context = createContext({});

    const first = await runWithWorkerContext(context, () => app.handle(request("/articles")));
    const second = await runWithWorkerContext(context, () => app.handle(request("/articles")));

    expect(first.status).toBe(200);
    expect(second.status).toBe(429);
  });
});
