import { Database as SqliteDatabase } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { drizzle } from "drizzle-orm/sqlite-proxy";

import { D1_MAX_BOUND_PARAMETERS } from "./batch";
import * as schema from "./schema";

const MIGRATIONS_DIR = join(import.meta.dir, "migrations");

type TProxyMethod = "run" | "all" | "values" | "get";

function applyMigrations(sqlite: SqliteDatabase): void {
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    sqlite.exec(readFileSync(join(MIGRATIONS_DIR, file), "utf8"));
  }
}

function runStatement(
  sqlite: SqliteDatabase,
  statement: { sql: string; params: unknown[]; method: TProxyMethod },
) {
  // Giữ đúng giới hạn của D1 để test bắt được truy vấn vượt 100 tham số (SQLite thường cho tới 32766).
  if (statement.params.length > D1_MAX_BOUND_PARAMETERS) {
    throw new Error(
      `D1 allows at most ${D1_MAX_BOUND_PARAMETERS} bound parameters, got ${statement.params.length}`,
    );
  }

  const prepared = sqlite.prepare(statement.sql);
  const params = statement.params as never[];

  if (statement.method === "run") {
    prepared.run(...params);

    return { rows: [] };
  }

  const rows = prepared.values(...params) as unknown[][];

  return { rows: statement.method === "get" ? (rows[0] ?? []) : rows };
}

/**
 * SQLite in-memory với đúng migration của D1, dùng cho test. Đi qua `sqlite-proxy` nên cùng kiểu
 * bất đồng bộ với D1, và `batch` chạy trong một transaction giống tính nguyên tử của `D1.batch`.
 */
export function createMemoryDatabase() {
  const sqlite = new SqliteDatabase(":memory:");

  sqlite.exec("PRAGMA foreign_keys = ON");
  applyMigrations(sqlite);

  const db = drizzle(
    async (sql, params, method) => runStatement(sqlite, { sql, params, method }),
    async (queries) => {
      const run = sqlite.transaction(() =>
        queries.map((query) => runStatement(sqlite, { ...query, params: query.params })),
      );

      return run();
    },
    { schema },
  );

  return { db, sqlite };
}
