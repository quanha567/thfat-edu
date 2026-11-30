import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";

export type { App } from "./app";

export const app = createApp();

const port = Number(env.PORT) || 3001;

if (process.env.NODE_ENV !== "test") {
  app.listen(port);
  logger.info(
    {
      host: app.server?.hostname,
      port: app.server?.port,
      logLevel: logger.level,
    },
    "server started",
  );
}

export default app;
