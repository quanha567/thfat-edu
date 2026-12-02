import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";

import { createApp } from "./app";
import { logger } from "./config/logger";
import { createDatabase } from "./db";
import { AttemptsService } from "./modules/attempts/attempts.service";
import type { TMailBinding } from "./modules/mail/mail.model";
import { withBodyCleanup } from "./runtime/body-cleanup";
import {
  runWithWorkerContext,
  type TMediaBucket,
  type TRateLimiterBinding,
} from "./runtime/worker-context";

export type TWorkerEnv = {
  HYPERDRIVE: { connectionString: string };
  RL_LOGIN?: TRateLimiterBinding;
  RL_REGISTER?: TRateLimiterBinding;
  RL_EXPENSIVE?: TRateLimiterBinding;
  RL_WRITE?: TRateLimiterBinding;
  RL_READ?: TRateLimiterBinding;
  EMAIL?: TMailBinding;
  MEDIA?: TMediaBucket;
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
        mailBinding: env.EMAIL,
        mediaBucket: env.MEDIA,
        waitUntil: (promise) => ctx.waitUntil(promise),
      },
      () => app.fetch(request),
    );

    return withBodyCleanup({
      response,
      cleanup: () => ctx.waitUntil(queryClient.end({ timeout: 5 })),
    });
  },

  /**
   * Cron Trigger (xem `triggers.crons` trong wrangler.jsonc): thu các bài thi đã quá hạn mà học
   * sinh bỏ dở, để chúng được chấm và vào bảng vinh danh. Xử lý tuần tự trên một kết nối.
   */
  async scheduled(_controller: unknown, env: TWorkerEnv, ctx: TExecutionContext): Promise<void> {
    const { db, queryClient } = createDatabase({
      connectionString: env.HYPERDRIVE.connectionString,
      max: 1,
    });

    try {
      const result = await runWithWorkerContext({ db, rateLimiters: {} }, () =>
        new AttemptsService(db).submitExpiredAttempts(),
      );

      if (result.found > 0) {
        logger.info(result, "cron: submitted expired attempts");
      }
    } finally {
      ctx.waitUntil(queryClient.end({ timeout: 5 }));
    }
  },
};
