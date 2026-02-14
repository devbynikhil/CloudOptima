// @ts-nocheck
import { prisma } from "../db/client";

const db = prisma as any;

type ListParams = {
  accountId?: string;
  type?: string;
  state?: string;
  region?: string;
  page?: number;
  pageSize?: number;
};

export async function listResources(params: ListParams) {
  const { accountId, type, state, region, page = 1, pageSize = 20 } = params;
  const where = {
    accountId: accountId || undefined,
    resourceType: type || undefined,
    state: state || undefined,
    region: region || undefined,
  };

  const [items, total] = await Promise.all([
    db.resource.findMany({
      where,
      orderBy: { lastSeen: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.resource.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function listIdle(accountId?: string) {
  const where = {
    accountId: accountId || undefined,
    OR: [{ state: "stopped" }, { estimatedCost: { lte: 0.01 } }],
  };
  return db.resource.findMany({
    where,
    orderBy: { lastSeen: "desc" },
    take: 50,
  });
}

export async function upsertResources(
  accountId: string,
  resources: Array<{
    resourceId: string;
    resourceType: string;
    region?: string | null;
    state?: string | null;
    specifications?: any;
    tags?: Record<string, any> | null;
    estimatedCost?: number | null;
  }>,
) {
  for (const resource of resources) {
    await db.resource.upsert({
      where: {
        accountId_resourceId: { accountId, resourceId: resource.resourceId },
      },
      update: {
        resourceType: resource.resourceType,
        region: resource.region,
        state: resource.state,
        specifications: resource.specifications,
        tags: resource.tags,
        estimatedCost: resource.estimatedCost,
        lastSeen: new Date(),
      },
      create: {
        ...resource,
        account: { connect: { id: accountId } },
      },
    });
  }
}
