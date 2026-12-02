import { drizzle as drizzleD1 } from "drizzle-orm/d1";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import type { SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";

import { env } from "../config/env";
import { getWorkerContext } from "../runtime/worker-context";
import { createRemoteD1Database } from "./remote-d1";
import * as schema from "./schema";

/**
 * Kiểu chung cho mọi cách chạy: binding D1 (Workers), D1 qua HTTP (Bun) và SQLite in-memory (test).
 * Cả ba đều bất đồng bộ nên service chỉ cần `await`.
 */
export type Database = BaseSQLiteDatabase<"async", unknown, typeof schema> & {
  batch: SqliteRemoteDatabase<typeof schema>["batch"];
};

/** Binding D1 của Workers; chỉ cần là giá trị mà drizzle-orm/d1 nhận. */
export type TD1Binding = Parameters<typeof drizzleD1>[0];

export function createD1Database(binding: TD1Binding): Database {
  return drizzleD1(binding, { schema });
}

function createProcessDatabase(): Database {
  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, D1_DATABASE_ID } = env;

  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN || !D1_DATABASE_ID) {
    throw new Error(
      "CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and D1_DATABASE_ID are required outside Cloudflare Workers.",
    );
  }

  return createRemoteD1Database({
    accountId: CLOUDFLARE_ACCOUNT_ID,
    apiToken: CLOUDFLARE_API_TOKEN,
    databaseId: D1_DATABASE_ID,
  });
}

let processDatabase: Database | undefined;

function getProcessDatabase(): Database {
  processDatabase ??= createProcessDatabase();

  return processDatabase;
}

/**
 * Trên Workers mỗi request lấy `db` từ `worker-context` (tạo từ binding D1). Ngoài Workers dùng một
 * client D1 qua HTTP cho cả process, tạo lười ở lần truy vấn đầu tiên.
 */
function resolveDatabase(): Database {
  return getWorkerContext()?.db ?? getProcessDatabase();
}

export const db: Database = new Proxy({} as Database, {
  get(_target, property) {
    const value = Reflect.get(resolveDatabase(), property);

    return typeof value === "function" ? value.bind(resolveDatabase()) : value;
  },
});

export { schema };
