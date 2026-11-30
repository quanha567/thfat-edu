export type TWithBodyCleanupOptions = {
  response: Response;
  cleanup: () => void;
};

/**
 * Gọi `cleanup` đúng một lần khi response đã gửi xong, kể cả stream dài như SSE; gọi sớm hơn sẽ cắt
 * ngang các truy vấn đang chạy. Dùng để đóng client Postgres của request.
 */
export function withBodyCleanup({ response, cleanup }: TWithBodyCleanupOptions): Response {
  let cleaned = false;

  function cleanupOnce(): void {
    if (cleaned) {
      return;
    }

    cleaned = true;
    cleanup();
  }

  if (!response.body) {
    cleanupOnce();

    return response;
  }

  const reader = response.body.getReader();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();

      if (done) {
        controller.close();
        cleanupOnce();

        return;
      }

      controller.enqueue(value);
    },
    cancel(reason) {
      cleanupOnce();

      return reader.cancel(reason);
    },
  });

  return new Response(stream, response);
}
