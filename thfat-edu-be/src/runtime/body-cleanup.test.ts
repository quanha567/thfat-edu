import { describe, expect, it, mock } from "bun:test";

import { withBodyCleanup } from "./body-cleanup";

function streamingResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  let index = 0;

  return new Response(
    new ReadableStream<Uint8Array>({
      pull(controller) {
        const chunk = chunks[index];
        index += 1;

        if (chunk === undefined) {
          controller.close();

          return;
        }

        controller.enqueue(encoder.encode(chunk));
      },
    }),
    { status: 201, headers: { "x-test": "kept" } },
  );
}

describe("withBodyCleanup", () => {
  it("cleans up immediately when there is no body", () => {
    const cleanup = mock(() => {});
    const response = withBodyCleanup({ response: new Response(null, { status: 204 }), cleanup });

    expect(response.status).toBe(204);
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it("waits until the body is fully read, then cleans up once", async () => {
    const cleanup = mock(() => {});
    const response = withBodyCleanup({ response: streamingResponse(["a", "b", "c"]), cleanup });

    expect(cleanup).not.toHaveBeenCalled();
    expect(await response.text()).toBe("abc");
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it("keeps status and headers of the original response", async () => {
    const response = withBodyCleanup({ response: streamingResponse(["x"]), cleanup: () => {} });

    expect(response.status).toBe(201);
    expect(response.headers.get("x-test")).toBe("kept");
    await response.text();
  });

  it("cleans up when the client cancels the stream", async () => {
    const cleanup = mock(() => {});
    const response = withBodyCleanup({ response: streamingResponse(["a", "b"]), cleanup });

    await response.body?.cancel();

    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it("does not clean up twice when cancelled after finishing", async () => {
    const cleanup = mock(() => {});
    const response = withBodyCleanup({ response: streamingResponse(["a"]), cleanup });

    await response.text();
    await response.body?.cancel().catch(() => {});

    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});
