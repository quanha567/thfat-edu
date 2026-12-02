import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";

import { createApp } from "./app";
import { logger } from "./config/logger";
import { createD1Database, type TD1Binding } from "./db";
import { AttemptsService } from "./modules/attempts/attempts.service";
import type { TMailBinding } from "./modules/mail/mail.model";
import {
  runWithWorkerContext,
  type TMediaBucket,
  type TRateLimiterBinding,
} from "./runtime/worker-context";

export type TWorkerEnv = {
  DB: TD1Binding;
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

const app = createApp({ config: { adapter: CloudflareAdapter }, docs: false }).compile();

export default {
  async fetch(request: Request, env: TWorkerEnv, ctx: TExecutionContext): Promise<Response> {
    return runWithWorkerContext(
      {
        db: createD1Database(env.DB),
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
  },

  /**
   * Cron Trigger (xem `triggers.crons` trong wrangler.jsonc): thu các bài thi đã quá hạn mà học
   * sinh bỏ dở, để chúng được chấm và vào bảng vinh danh. Xử lý tuần tự.
   */
  async scheduled(_controller: unknown, env: TWorkerEnv): Promise<void> {
    const db = createD1Database(env.DB);
    const result = await runWithWorkerContext({ db, rateLimiters: {} }, () =>
      new AttemptsService(db).submitExpiredAttempts(),
    );

    if (result.found > 0) {
      logger.info(result, "cron: submitted expired attempts");
    }
  },
};
