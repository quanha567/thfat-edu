/** Service binding tới BE Worker (`env.BE.fetch`). */
export type TBackendBinding = {
  fetch: (request: Request) => Promise<Response>;
};

/**
 * Host giả cho các `fetch` phía server tới BE (đặt `BACKEND_URL=http://backend.internal`). BE không
 * có URL public nên những request này được chuyển qua service binding thay vì ra internet.
 */
export const BACKEND_INTERNAL_HOST = "backend.internal";

/** Binding của request đang xử lý; gán ở `worker.ts`, đọc bởi `fetch` đã vá. */
export const backendState: { binding: TBackendBinding | undefined } = { binding: undefined };

export function isApiRequest(url: URL): boolean {
  return url.pathname === "/api" || url.pathname.startsWith("/api/");
}

export type TCreateBackendAwareFetchOptions = {
  originalFetch: typeof fetch;
  getBackend: () => TBackendBinding | undefined;
};

export function createBackendAwareFetch({
  originalFetch,
  getBackend,
}: TCreateBackendAwareFetchOptions): typeof fetch {
  return (input, init) => {
    const request = new Request(input, init);

    if (new URL(request.url).hostname !== BACKEND_INTERNAL_HOST) {
      return originalFetch(request);
    }

    const backend = getBackend();

    if (!backend) {
      return Promise.reject(new Error("Backend service binding (BE) is not available."));
    }

    return backend.fetch(request);
  };
}
