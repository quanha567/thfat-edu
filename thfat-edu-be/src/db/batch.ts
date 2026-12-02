import type { BatchItem } from "drizzle-orm/batch";

import type { Database } from "./index";

/** D1 chỉ cho tối đa 100 tham số ràng buộc mỗi câu lệnh (kể cả `IN (...)` và `INSERT` nhiều dòng). */
export const D1_MAX_BOUND_PARAMETERS = 100;

export type TBatchItem = BatchItem<"sqlite">;

/**
 * Chia `items` thành các lô sao cho mỗi lô có tối đa `parametersPerItem` x kích thước lô ≤ 100 tham
 * số.
 */
export function chunkForD1<TItem>(items: readonly TItem[], parametersPerItem: number): TItem[][] {
  const size = Math.max(1, Math.floor(D1_MAX_BOUND_PARAMETERS / Math.max(1, parametersPerItem)));
  const chunks: TItem[][] = [];

  for (let start = 0; start < items.length; start += size) {
    chunks.push(items.slice(start, start + size));
  }

  return chunks;
}

/**
 * Chạy các câu lệnh trong một `D1.batch` (nguyên tử: một câu lỗi thì cả lô rollback). Thay cho
 * `db.transaction`, vì D1 không có transaction tương tác. Danh sách rỗng thì không làm gì.
 */
export async function runBatch(database: Database, items: readonly TBatchItem[]) {
  const [first, ...rest] = items;

  if (!first) {
    return [];
  }

  return database.batch([first, ...rest]);
}
