import { afterAll, afterEach, beforeEach, describe, expect, it } from "bun:test";

import { env } from "../config/env";
import { AppError } from "../middlewares/error-handler";
import { assertTurnstile, isTurnstileEnabled } from "./turnstile.service";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

type TFetchCall = { url: string; body: URLSearchParams };

const originalFetch = globalThis.fetch;
const originalSecret = env.TURNSTILE_SECRET_KEY;

function request(headers: HeadersInit = {}): Request {
  return new Request("http://localhost/auth/login", { method: "POST", headers });
}

function mockSiteverify(respond: () => Response): TFetchCall[] {
  const calls: TFetchCall[] = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      body: new URLSearchParams(String(init?.body ?? "")),
    });

    return respond();
  }) as unknown as typeof fetch;

  return calls;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function catchError(promise: Promise<unknown>): Promise<unknown> {
  return promise.then(
    () => undefined,
    (error: unknown) => error,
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

describe("assertTurnstile", () => {
  it("is skipped entirely when no secret is configured", async () => {
    env.TURNSTILE_SECRET_KEY = undefined;
    const calls = mockSiteverify(() => jsonResponse({ success: false }));

    await assertTurnstile({ token: undefined, action: "login", request: request() });

    expect(isTurnstileEnabled()).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it("rejects a missing token without calling Cloudflare", async () => {
    const calls = mockSiteverify(() => jsonResponse({ success: true }));

    const error = await catchError(
      assertTurnstile({ token: undefined, action: "login", request: request() }),
    );

    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ statusCode: 403, code: "TURNSTILE_FAILED" });
    expect(calls).toHaveLength(0);
  });

  it("accepts a token that Cloudflare confirms for the same action", async () => {
    mockSiteverify(() => jsonResponse({ success: true, action: "login" }));

    await expect(
      assertTurnstile({ token: "good-token", action: "login", request: request() }),
    ).resolves.toBeUndefined();
  });

  it("sends the secret, token and client IP to siteverify", async () => {
    const calls = mockSiteverify(() => jsonResponse({ success: true, action: "register" }));

    await assertTurnstile({
      token: "tok-1",
      action: "register",
      request: request({ "cf-connecting-ip": "203.0.113.7" }),
    });

    expect(calls[0]?.url).toBe(SITEVERIFY_URL);
    expect(calls[0]?.body.get("secret")).toBe("test-secret");
    expect(calls[0]?.body.get("response")).toBe("tok-1");
    expect(calls[0]?.body.get("remoteip")).toBe("203.0.113.7");
  });

  it("omits remoteip when the IP header is absent", async () => {
    const calls = mockSiteverify(() => jsonResponse({ success: true, action: "login" }));

    await assertTurnstile({ token: "tok", action: "login", request: request() });

    expect(calls[0]?.body.has("remoteip")).toBe(false);
  });

  it("rejects a token Cloudflare marks as invalid", async () => {
    mockSiteverify(() =>
      jsonResponse({ success: false, "error-codes": ["invalid-input-response"] }),
    );

    const error = await catchError(
      assertTurnstile({ token: "bad", action: "login", request: request() }),
    );

    expect(error).toMatchObject({ statusCode: 403, code: "TURNSTILE_FAILED" });
  });

  it("rejects a token that was issued for a different action", async () => {
    mockSiteverify(() => jsonResponse({ success: true, action: "register" }));

    const error = await catchError(
      assertTurnstile({ token: "tok", action: "login", request: request() }),
    );

    expect(error).toMatchObject({ statusCode: 403, code: "TURNSTILE_FAILED" });
  });

  it("rejects a successful token that carries no action", async () => {
    mockSiteverify(() => jsonResponse({ success: true }));

    const error = await catchError(
      assertTurnstile({ token: "tok", action: "login", request: request() }),
    );

    expect(error).toMatchObject({ statusCode: 403, code: "TURNSTILE_FAILED" });
  });

  it("fails closed with 503 when Cloudflare answers with an error status", async () => {
    mockSiteverify(() => new Response("oops", { status: 500 }));

    const error = await catchError(
      assertTurnstile({ token: "tok", action: "login", request: request() }),
    );

    expect(error).toMatchObject({ statusCode: 503, code: "TURNSTILE_UNAVAILABLE" });
  });

  it("fails closed with 503 when the request itself fails", async () => {
    globalThis.fetch = (async () => {
      throw new Error("network down");
    }) as unknown as typeof fetch;

    const error = await catchError(
      assertTurnstile({ token: "tok", action: "login", request: request() }),
    );

    expect(error).toMatchObject({ statusCode: 503, code: "TURNSTILE_UNAVAILABLE" });
  });
});
