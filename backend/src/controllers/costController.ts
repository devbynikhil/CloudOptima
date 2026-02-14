import { Request, Response } from "express";
import { z } from "zod";
import { getDashboard } from "../services/dashboardService";

export async function dashboard(req: Request, res: Response) {
  const schema = z.object({
    accountId: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  });
  const query = schema.parse(req.query);
  const data = await getDashboard(query);
  res.json({
    total: data.total,
    byService: data.byService,
    daily: data.daily,
  });
}

export async function anomalies(req: Request, res: Response) {
  const schema = z.object({
    accountId: z.string().optional(),
    days: z.coerce.number().default(7),
  });
  const query = schema.parse(req.query);
  const since = new Date(Date.now() - query.days * 24 * 60 * 60 * 1000);
  const data = await getDashboard({
    accountId: query.accountId,
    startDate: since.toISOString(),
  });
  const amounts = data.daily.map((d) => d.amount);
  const avg = amounts.reduce((a, b) => a + b, 0) / (amounts.length || 1);
  const anomalies = data.daily
    .filter((d) => d.amount > avg * 1.25)
    .map((d) => ({ date: d.date, amount: d.amount, baseline: avg }));
  res.json({ anomalies });
}
