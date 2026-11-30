import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";

import { createApp } from "./app";
import { createDatabase } from "./db";
import { runWithWorkerContext, type TRateLimiterBinding } from "./runtime/worker-context";

export type TWorkerEnv = {
  HYPERDRIVE: { connectionString: string };
  RL_LOGIN?: TRateLimiterBinding;
  RL_REGISTER?: TRateLimiterBinding;
  RL_EXPENSIVE?: TRateLimiterBinding;
  RL_WRITE?: TRateLimiterBinding;
  RL_READ?: TRateLimiterBinding;
};

export type TExecutionContext = {
  waitUntil: (promise: Promise<unknown>) => void;
};

// Hyperdrive đã pool ở phía Cloudflare, nên mỗi request chỉ cần vài kết nối ngắn hạn
// (Workers giới hạn 6 kết nối ra ngoài cùng lúc).
const MAX_CONNECTIONS_PER_REQUEST = 5;

const app = createApp({ config: { adapter: CloudflareAdapter }, docs: false }).compile();

/**
 * Đóng client Postgres khi response đã gửi xong, kể cả stream dài như SSE; đóng sớm hơn sẽ cắt
 * ngang các truy vấn đang chạy.
 */
function withBodyCleanup({ response, cleanup }: { response: Response; cleanup: () => void }) {
  if (!response.body) {
    cleanup();

    return response;
  }

  const reader = response.body.getReader();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();

      if (done) {
        controller.close();
        cleanup();

        return;
      }

      controller.enqueue(value);
    },
    cancel(reason) {
      cleanup();

      return reader.cancel(reason);
    },
  });

  return new Response(stream, response);
}

export default {
  async fetch(request: Request, env: TWorkerEnv, ctx: TExecutionContext): Promise<Response> {
    const { db, queryClient } = createDatabase({
      connectionString: env.HYPERDRIVE.connectionString,
      max: MAX_CONNECTIONS_PER_REQUEST,
    });

    const response = await runWithWorkerContext(
      {
        db,
        rateLimiters: {
          login: env.RL_LOGIN,
          register: env.RL_REGISTER,
          expensive: env.RL_EXPENSIVE,
          write: env.RL_WRITE,
          read: env.RL_READ,
        },
      },
      () => app.fetch(request),
    );

    return withBodyCleanup({
      response,
      cleanup: () => ctx.waitUntil(queryClient.end({ timeout: 5 })),
    });
  },
};
