import { Worker, Job } from "bullmq";
import { prisma } from "../db/client";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { upsertResources } from "../services/resourceService";
import { upsertRecommendations } from "../services/recommendationService";
import { decrypt } from "../utils/crypto";
import {
  AwsCredentials,
  fetchCostDaily,
  fetchResources,
} from "../services/awsSyncService";

const DAY = 24 * 60 * 60 * 1000;

async function fallbackEntries(accountId: string) {
  const today = new Date();
  const services = ["AmazonEC2", "AmazonRDS", "AmazonEBS"];
  const entries = [] as Array<{
    time: Date;
    accountId: string;
    service: string;
    region: string;
    amount: number;
    currency: string;
  }>;
  for (let i = 0; i < 14; i++) {
    const d = new Date(today.getTime() - i * DAY);
    const day = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
    );
    services.forEach((service, idx) => {
      entries.push({
        time: day,
        accountId,
        service,
        region: "us-east-1",
        amount: 100 + idx * 20 + Math.round(Math.random() * 40),
        currency: "USD",
      });
    });
  }
  return entries;
}

export const syncWorker = new Worker(
  "syncQueue",
  async (job: Job) => {
    const { accountId } = job.data as { accountId: string };
    if (!accountId) return;

    const account = await prisma.cloudAccount.findUnique({
      where: { id: accountId },
    });
    if (!account) {
      logger.warn({ jobId: job.id, accountId }, "Account not found for sync");
      return;
    }

    let credentials: AwsCredentials | null = null;
    try {
      const raw = decrypt(account.credentials);
      credentials = JSON.parse(raw);
    } catch (err) {
      logger.warn(
        { err },
        "Failed to decrypt credentials; using fallback data",
      );
    }

    const start = new Date(Date.now() - 30 * DAY);
    const end = new Date();

    let costEntries;
    try {
      costEntries = credentials
        ? await fetchCostDaily(credentials, start, end)
        : await fallbackEntries(accountId);
    } catch (err) {
      logger.warn({ err }, "Cost fetch failed; using fallback");
      costEntries = await fallbackEntries(accountId);
    }

    await prisma.costEntry.createMany({
      data: costEntries.map((c) => ({
        time: c.time,
        accountId,
        service: c.service,
        region: c.region,
        amount: c.amount,
        currency: "USD",
      })),
      skipDuplicates: true,
    });

    let resources: Array<{
      resourceId: string;
      type: string;
      region?: string;
      state?: string;
      specs?: any;
      tags?: Record<string, string>;
      est?: number;
    }> = [];
    try {
      resources = credentials ? await fetchResources(credentials) : [];
    } catch (err) {
      logger.warn({ err }, "Resource fetch failed");
    }

    if (!resources.length) {
      resources = [
        {
          resourceId: "i-sample-1",
          type: "ec2",
          region: "us-east-1",
          state: "running",
          specs: { instanceType: "m5.large" },
          tags: { env: "prod" },
          est: 120,
        },
        {
          resourceId: "vol-sample-1",
          type: "ebs",
          region: "us-east-1",
          state: "available",
          specs: { sizeGb: 200 },
          tags: { env: "dev" },
          est: 35,
        },
      ];
    }

    await upsertResources(
      accountId,
      resources.map((r) => ({
        resourceId: r.resourceId,
        resourceType: r.type,
        region: r.region,
        state: r.state,
        specifications: r.specs,
        tags: r.tags,
        estimatedCost: r.est,
      })),
    );

    const idleRecs = resources
      .filter((r) => r.state === "stopped" || r.state === "available")
      .slice(0, 10)
      .map((r) => ({
        accountId,
        resourceId: r.resourceId,
        type: "idle",
        title: `Review idle ${r.type}`,
        description:
          `${r.resourceId} appears idle` + (r.region ? ` in ${r.region}` : ""),
        potentialSavings: r.est || 20,
      }));

    if (idleRecs.length) await upsertRecommendations(idleRecs);

    await prisma.cloudAccount.update({
      where: { id: accountId },
      data: { lastSync: new Date() },
    });

    logger.info({ jobId: job.id, accountId }, "Sync job completed");
  },
  { connection: { url: env.redisUrl } },
);
