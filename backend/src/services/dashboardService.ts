import { prisma } from "../db/client";

type DashboardParams = {
  accountId?: string;
  startDate?: string;
  endDate?: string;
};

export async function getDashboard(params: DashboardParams) {
  const start = params.startDate
    ? new Date(params.startDate)
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const end = params.endDate ? new Date(params.endDate) : new Date();
  const where = {
    accountId: params.accountId || undefined,
    time: { gte: start, lte: end },
  } as const;

  const [total, byService, daily] = await Promise.all([
    prisma.costEntry.aggregate({ _sum: { amount: true }, where }),
    prisma.costEntry.groupBy({
      by: ["service"],
      where,
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
      take: 10,
    }),
    prisma.costEntry.groupBy({
      by: ["time"],
      where,
      _sum: { amount: true },
      orderBy: { time: "asc" },
    }),
  ]);

  return {
    total: total._sum.amount || 0,
    byService,
    daily: daily.map((d) => ({ date: d.time, amount: d._sum.amount || 0 })),
  };
}
