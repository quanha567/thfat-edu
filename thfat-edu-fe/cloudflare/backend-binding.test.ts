import { describe, expect, it, vi } from "vitest";

import {
  BACKEND_INTERNAL_HOST,
  createBackendAwareFetch,
  isApiRequest,
  type TBackendBinding,
} from "./backend-binding";

function createFetchMocks() {
  const originalFetch = vi.fn<typeof fetch>(async () => new Response("origin"));
  const backend: TBackendBinding = {
    fetch: vi.fn<TBackendBinding["fetch"]>(async () => new Response("backend")),
  };

  return { originalFetch, backend };
}

describe("isApiRequest", () => {
  it.each([
    ["https://app.dev/api/auth/login", true],
    ["https://app.dev/api", true],
    ["https://app.dev/api/", true],
    ["https://app.dev/apiary", false],
    ["https://app.dev/exams", false],
    ["https://app.dev/", false],
  ])("%s -> %s", (url, expected) => {
    expect(isApiRequest(new URL(url))).toBe(expected);
  });
});

describe("createBackendAwareFetch", () => {
  it("routes the internal host through the backend binding", async () => {
    const { originalFetch, backend } = createFetchMocks();
    const wrapped = createBackendAwareFetch({
      originalFetch,
      getBackend: () => backend,
    });

    const response = await wrapped(`http://${BACKEND_INTERNAL_HOST}/api/site-info`);

    expect(await response.text()).toBe("backend");
    expect(backend.fetch).toHaveBeenCalledTimes(1);
    expect(originalFetch).not.toHaveBeenCalled();
  });

  it("keeps method and body when forwarding to the backend", async () => {
    const { originalFetch, backend } = createFetchMocks();
    const wrapped = createBackendAwareFetch({
      originalFetch,
      getBackend: () => backend,
    });

    await wrapped(`http://${BACKEND_INTERNAL_HOST}/api/echo`, {
      method: "POST",
      body: JSON.stringify({ a: 1 }),
      headers: { "content-type": "application/json" },
    });

    const forwarded = vi.mocked(backend.fetch).mock.calls[0]?.[0];

    expect(forwarded?.method).toBe("POST");
    expect(await forwarded?.json()).toEqual({ a: 1 });
  });

  it("sends other hosts to the original fetch", async () => {
    const { originalFetch, backend } = createFetchMocks();
    const wrapped = createBackendAwareFetch({
      originalFetch,
      getBackend: () => backend,
    });

    const response = await wrapped("https://ik.imagekit.io/x.png");

    expect(await response.text()).toBe("origin");
    expect(backend.fetch).not.toHaveBeenCalled();
  });

  it("rejects when the binding is missing", async () => {
    const { originalFetch } = createFetchMocks();
    const wrapped = createBackendAwareFetch({
      originalFetch,
      getBackend: () => undefined,
    });

    await expect(wrapped(`http://${BACKEND_INTERNAL_HOST}/api/health`)).rejects.toThrow(
      "Backend service binding",
    );
  });
});
