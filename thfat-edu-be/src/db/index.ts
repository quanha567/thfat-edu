import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "../config/env";
import { getWorkerContext } from "../runtime/worker-context";
import * as schema from "./schema";

const PROCESS_POOL_SIZE = 10;

export type TCreateDatabaseOptions = {
  connectionString: string;
  max: number;
};

export function createDatabase({ connectionString, max }: TCreateDatabaseOptions) {
  const queryClient = postgres(connectionString, {
    max,
    idle_timeout: 20,
    connect_timeout: 10,
    // Hyperdrive đã pool kết nối; bỏ bước fetch kiểu mảng để khỏi tốn thêm một round trip.
    fetch_types: false,
  });

  return { queryClient, db: drizzle(queryClient, { schema }) };
}

export type Database = ReturnType<typeof createDatabase>["db"];

function createProcessDatabase() {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required outside Cloudflare Workers.");
  }

  return createDatabase({
    connectionString: env.DATABASE_URL,
    max: PROCESS_POOL_SIZE,
  });
}

let processDatabase: ReturnType<typeof createProcessDatabase> | undefined;

function getProcessDatabase() {
  processDatabase ??= createProcessDatabase();

  return processDatabase;
}

/**
 * Trên Workers mỗi request có client riêng (lấy từ `worker-context`), vì I/O của postgres-js không
 * dùng chung được giữa các request. Ngoài Workers dùng một client chung cho cả process, tạo lười ở
 * lần truy vấn đầu tiên.
 */
function resolveDatabase(): Database {
  return getWorkerContext()?.db ?? getProcessDatabase().db;
}

export const db: Database = new Proxy({} as Database, {
  get(_target, property) {
    const value = Reflect.get(resolveDatabase(), property);

    return typeof value === "function" ? value.bind(resolveDatabase()) : value;
  },
});

/** Đóng client của process (dùng cho seed script). Không làm gì nếu chưa kết nối. */
export async function closeProcessDatabase(): Promise<void> {
  await processDatabase?.queryClient.end();
}

export { schema };
