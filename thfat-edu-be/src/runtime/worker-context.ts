import { AsyncLocalStorage } from "node:async_hooks";

import type { TRequestContext } from "../config/logger";
import type { Database } from "../db";
import type { TRateLimitBucket } from "../middlewares/rate-limit";
import type { TMailBinding } from "../modules/mail/mail.model";

/** Rate Limiting binding của Cloudflare (`env.X.limit({ key })`). */
export type TRateLimiterBinding = {
  limit: (options: { key: string }) => Promise<{ success: boolean }>;
};

export type TWorkerContext = {
  /** Drizzle client riêng cho request này (Workers không dùng chung I/O giữa các request). */
  db: Database;
  rateLimiters: Partial<Record<TRateLimitBucket, TRateLimiterBinding>>;
  /** Binding `send_email` của Cloudflare. Không có (dev, test) thì bỏ qua việc gửi mail. */
  mailBinding?: TMailBinding;
  /** `ctx.waitUntil` của Worker, để việc chạy nền (gửi mail) không chặn response. */
  waitUntil?: (promise: Promise<unknown>) => void;
  /**
   * Workers không có `AsyncLocalStorage.enterWith()`, nên request id của logger nằm ở đây (gán
   * trong middleware logger) thay vì dùng `enterWith`.
   */
  requestContext?: TRequestContext;
};

const workerContext = new AsyncLocalStorage<TWorkerContext>();

export function runWithWorkerContext<TResult>(context: TWorkerContext, fn: () => TResult): TResult {
  return workerContext.run(context, fn);
}

export function getWorkerContext(): TWorkerContext | undefined {
  return workerContext.getStore();
}
