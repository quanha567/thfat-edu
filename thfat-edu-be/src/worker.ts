import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";

import { createApp } from "./app";
import { createDatabase } from "./db";
import { withBodyCleanup } from "./runtime/body-cleanup";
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
