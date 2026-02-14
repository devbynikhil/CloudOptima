import { prisma } from "../db/client";

export async function list(userId: string) {
  return prisma.budget.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function create(data: {
  userId: string;
  accountId?: string | null;
  name: string;
  amount: number;
  currency?: string;
  period?: string;
  notificationThresholds?: number[];
  startDate?: Date | null;
  endDate?: Date | null;
}) {
  return prisma.budget.create({ data });
}

export async function update(
  id: string,
  data: Partial<{
    name: string;
    amount: number;
    currency: string;
    period: string;
    notificationThresholds: number[];
    startDate: Date | null;
    endDate: Date | null;
    accountId?: string | null;
  }>,
) {
  return prisma.budget.update({ where: { id }, data });
}

export async function remove(id: string) {
  return prisma.budget.delete({ where: { id } });
}

export async function status(id: string) {
  const budget = await prisma.budget.findUnique({ where: { id } });
  if (!budget) throw new Error("Budget not found");

  const now = new Date();
  const start =
    budget.startDate ?? new Date(now.getFullYear(), now.getMonth(), 1);
  const end =
    budget.endDate ??
    (() => {
      if (budget.period === "quarterly") {
        const quarter = Math.floor(now.getMonth() / 3);
        return new Date(now.getFullYear(), quarter * 3 + 3, 0);
      }
      if (budget.period === "yearly")
        return new Date(now.getFullYear(), 11, 31);
      return new Date(now.getFullYear(), now.getMonth() + 1, 0);
    })();

  const spendAgg = await prisma.costEntry.aggregate({
    _sum: { amount: true },
    where: {
      accountId: budget.accountId || undefined,
      time: {
        gte: start,
        lte: end,
      },
    },
  });

  return {
    budget,
    spend: spendAgg._sum.amount || 0,
    start,
    end,
  };
}
