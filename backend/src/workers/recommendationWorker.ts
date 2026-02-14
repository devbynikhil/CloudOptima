import { Worker, Job } from "bullmq";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export const recommendationWorker = new Worker(
  "recommendationQueue",
  async (job: Job) => {
    logger.info({ jobId: job.id }, "Generate recommendations placeholder");
  },
  { connection: { url: env.redisUrl } },
);
