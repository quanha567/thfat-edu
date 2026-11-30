import { describe, expect, it } from "vitest";

import { isTurnstileBlocking } from "./turnstile";

describe("isTurnstileBlocking", () => {
  it("does not block when Turnstile is disabled, even without a token", () => {
    expect(isTurnstileBlocking({ enabled: false, token: null })).toBe(false);
  });

  it("blocks while Turnstile is enabled and no token has been issued yet", () => {
    expect(isTurnstileBlocking({ enabled: true, token: null })).toBe(true);
  });

  it("treats an empty token as missing", () => {
    expect(isTurnstileBlocking({ enabled: true, token: "" })).toBe(true);
  });

  it("allows submitting once a token is available", () => {
    expect(isTurnstileBlocking({ enabled: true, token: "token-123" })).toBe(false);
  });
});
