import app from "./app";
import { env } from "./config/env";
import { logger } from "./utils/logger";

const server = app.listen(env.port, () => {
  logger.info(`API running on http://localhost:${env.port}`);
});

process.on("SIGTERM", () => {
  server.close(() => logger.info("Server closed"));
});
