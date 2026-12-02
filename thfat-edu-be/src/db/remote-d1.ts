import { drizzle } from "drizzle-orm/sqlite-proxy";

import * as schema from "./schema";

export type TRemoteD1Options = {
  accountId: string;
  apiToken: string;
  databaseId: string;
};

type TRawStatementResult = {
  success: boolean;
  results: { columns: string[]; rows: unknown[][] };
};

type TRawResponse = {
  success: boolean;
  errors?: { message: string }[];
  result?: TRawStatementResult[];
};

type TStatement = { sql: string; params: unknown[] };

type TProxyMethod = "run" | "all" | "values" | "get";

const REQUEST_TIMEOUT_MS = 30_000;

async function queryRaw(options: TRemoteD1Options, statements: TStatement[]) {
  const { accountId, apiToken, databaseId } = options;
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/raw`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${apiToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ batch: statements }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  );
  const body = (await response.json()) as TRawResponse;

  if (!response.ok || !body.success || !body.result) {
    const detail = body.errors?.map((error) => error.message).join("; ") ?? response.statusText;

    throw new Error(`D1 HTTP query failed (${response.status}): ${detail}`);
  }

  return body.result;
}

function toProxyRows(result: TRawStatementResult | undefined, method: TProxyMethod) {
  const rows = result?.results.rows ?? [];

  return { rows: method === "get" ? (rows[0] ?? []) : rows };
}

/**
 * D1 qua HTTP API, dùng khi chạy dưới Bun (dev, script). Remote bindings của wrangler không chạy
 * dưới Bun (oven-sh/bun#39247) nên không dùng được binding thật (ADR 0007). Mỗi truy vấn là một
 * lượt gọi HTTP, chậm hơn binding nhưng đủ cho dev; production luôn dùng binding.
 */
export function createRemoteD1Database(options: TRemoteD1Options) {
  return drizzle(
    async (sql, params, method) => {
      const [result] = await queryRaw(options, [{ sql, params }]);

      return toProxyRows(result, method);
    },
    async (queries) => {
      const results = await queryRaw(
        options,
        queries.map((query) => ({ sql: query.sql, params: query.params })),
      );

      return results.map((result, index) => toProxyRows(result, queries[index]?.method ?? "all"));
    },
    { schema },
  );
}
