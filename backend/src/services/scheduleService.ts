import { prisma } from "../db/client";

export async function list(userId: string) {
  return prisma.scheduledAction.findMany({
    where: { account: { userId } },
    orderBy: { createdAt: "desc" },
  });
}

export async function create(data: {
  userId: string;
  accountId: string;
  resourceId?: string;
  actionType: string;
  scheduleCron: string;
  timezone?: string;
  enabled?: boolean;
}) {
  return prisma.scheduledAction.create({ data });
}

export async function update(
  id: string,
  data: Partial<{
    actionType: string;
    scheduleCron: string;
    timezone: string;
    enabled: boolean;
    resourceId?: string | null;
  }>,
) {
  return prisma.scheduledAction.update({ where: { id }, data });
}

export async function remove(id: string) {
  return prisma.scheduledAction.delete({ where: { id } });
}
