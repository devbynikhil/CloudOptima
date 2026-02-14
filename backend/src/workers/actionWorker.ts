import { Worker, Job } from "bullmq";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { prisma } from "../db/client";
import { decrypt } from "../utils/crypto";
import {
  AwsCredentials,
  startInstance,
  stopInstance,
} from "../services/awsSyncService";

type ActionJob = {
  accountId: string;
  resourceId?: string;
  actionType: string;
};

export const actionWorker = new Worker(
  "actionQueue",
  async (job: Job) => {
    const payload = job.data as ActionJob;
    if (!payload.accountId) return;

    const account = await prisma.cloudAccount.findUnique({
      where: { id: payload.accountId },
    });
    if (!account) {
      logger.warn({ payload }, "Account not found for action job");
      return;
    }

    let creds: AwsCredentials | null = null;
    try {
      creds = JSON.parse(decrypt(account.credentials));
    } catch (err) {
      logger.error({ err }, "Failed to decrypt credentials for action job");
      return;
    }

    if (!creds) {
      logger.warn({ payload }, "Missing credentials for action job");
      return;
    }

    if (!payload.resourceId) {
      logger.warn({ payload }, "No resourceId provided for action job");
      return;
    }

    try {
      if (payload.actionType === "stop") {
        await stopInstance(creds, payload.resourceId);
      } else if (payload.actionType === "start") {
        await startInstance(creds, payload.resourceId);
      }
      logger.info({ jobId: job.id, payload }, "Action executed");
    } catch (err) {
      logger.error({ err, payload }, "Action execution failed");
    }
  },
  { connection: { url: env.redisUrl } },
);
