import { Prisma } from "@prisma/client";
import { prisma } from "../db/client";
import { actionQueue } from "../workers/queues";

export async function list(accountId?: string, status?: string) {
  return prisma.recommendation.findMany({
    where: {
      accountId: accountId || undefined,
      status: status || undefined,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function apply(id: string) {
  const rec = await prisma.recommendation.update({
    where: { id },
    data: { status: "applied" },
  });

  if (rec.resourceId && rec.accountId) {
    await actionQueue.add("apply-recommendation", {
      accountId: rec.accountId,
      resourceId: rec.resourceId,
      type: rec.type,
      actionType: rec.type === "idle" ? "stop" : "noop",
    });
  }

  return rec;
}

export async function dismiss(id: string) {
  return prisma.recommendation.update({
    where: { id },
    data: { status: "dismissed" },
  });
}

export async function upsertRecommendations(
  items: Array<{
    accountId: string;
    resourceId?: string;
    type: string;
    title: string;
    description: string;
    potentialSavings?: number;
    currency?: string;
    currentDetails?: Prisma.InputJsonValue;
    recommendedDetails?: Prisma.InputJsonValue;
  }>,
) {
  for (const item of items) {
    await prisma.recommendation.create({ data: { ...item } });
  }
}
