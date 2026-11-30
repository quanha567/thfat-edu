import { afterAll, afterEach, beforeEach, describe, expect, it } from "bun:test";

import { Elysia } from "elysia";

import { env } from "../../config/env";
import { errorHandlerPlugin } from "../../middlewares/error-handler";
import { registerRoutes } from "../invite-codes/invite-codes.routes";
import { authRoutes } from "./auth.routes";
import { type AuthService } from "./auth.service";

const originalFetch = globalThis.fetch;
const originalSecret = env.TURNSTILE_SECRET_KEY;

const mockAuthService = {
  login: async () => ({
    user: {
      id: "u1",
      email: "student@thfat.edu.vn",
      fullName: "Em Học Sinh",
      avatarUrl: null,
      role: "student" as const,
      isActive: true,
      studentProfile: null,
      teacherProfile: null,
    },
    sessionToken: "session-token",
  }),
} as unknown as AuthService;

const app = new Elysia()
  .use(errorHandlerPlugin)
  .decorate("authService", mockAuthService)
  .use(authRoutes)
  .use(registerRoutes);

function mockSiteverify(result: { success: boolean; action?: string }): void {
  globalThis.fetch = (async () =>
    new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    })) as unknown as typeof fetch;
}

function post(path: string, body: unknown): Promise<Response> {
  return app.handle(
    new Request(`http://localhost${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  env.TURNSTILE_SECRET_KEY = "test-secret";
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

afterAll(() => {
  env.TURNSTILE_SECRET_KEY = originalSecret;
});

describe("Turnstile on POST /auth/login", () => {
  it("rejects a login without a Turnstile token", async () => {
    const response = await post("/auth/login", { idToken: "mock-token:a@b.co" });
    const body = (await response.json()) as { code: string };

    expect(response.status).toBe(403);
    expect(body.code).toBe("TURNSTILE_FAILED");
  });

  it("rejects a login when Cloudflare says the token is invalid", async () => {
    mockSiteverify({ success: false });

    const response = await post("/auth/login", {
      idToken: "mock-token:a@b.co",
      turnstileToken: "bad",
    });

    expect(response.status).toBe(403);
  });

  it("rejects a token issued for the register form", async () => {
    mockSiteverify({ success: true, action: "register" });

    const response = await post("/auth/login", {
      idToken: "mock-token:a@b.co",
      turnstileToken: "reused",
    });

    expect(response.status).toBe(403);
  });

  it("logs in when the token is valid for the login action", async () => {
    mockSiteverify({ success: true, action: "login" });

    const response = await post("/auth/login", {
      idToken: "mock-token:a@b.co",
      turnstileToken: "good",
    });

    expect(response.status).toBe(200);
  });

  it("does not require a token when Turnstile is not configured", async () => {
    env.TURNSTILE_SECRET_KEY = undefined;

    const response = await post("/auth/login", { idToken: "mock-token:a@b.co" });

    expect(response.status).toBe(200);
  });
});

describe("Turnstile on POST /register", () => {
  const registerBody = {
    code: "ABC123",
    fullName: "Nguyen Van A",
    email: "a@example.com",
    password: "Secret123@",
  };

  it("rejects a registration without a token before touching the invite code", async () => {
    const response = await post("/register", registerBody);
    const body = (await response.json()) as { code: string };

    expect(response.status).toBe(403);
    expect(body.code).toBe("TURNSTILE_FAILED");
  });

  it("rejects a token issued for the login form", async () => {
    mockSiteverify({ success: true, action: "login" });

    const response = await post("/register", { ...registerBody, turnstileToken: "reused" });

    expect(response.status).toBe(403);
  });
});
