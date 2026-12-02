import { defineConfig } from "drizzle-kit";

// Migration cho D1: drizzle-kit chỉ sinh file SQL; `wrangler d1 migrations apply` mới áp vào D1.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  verbose: true,
  strict: true,
});
