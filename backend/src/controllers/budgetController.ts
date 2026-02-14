import { Response } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth";
import * as budgetService from "../services/budgetService";

const budgetSchema = z.object({
  accountId: z.string().optional(),
  name: z.string(),
  amount: z.number(),
  currency: z.string().optional(),
  period: z.string().optional(),
  notificationThresholds: z.array(z.number()).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

export async function listBudgets(req: AuthRequest, res: Response) {
  const items = await budgetService.list(req.user!.id);
  res.json({ items });
}

export async function createBudget(req: AuthRequest, res: Response) {
  const body = budgetSchema.parse(req.body);
  const item = await budgetService.create({ ...body, userId: req.user!.id });
  res.status(201).json(item);
}

export async function updateBudget(req: AuthRequest, res: Response) {
  const body = budgetSchema.partial().parse(req.body);
  const item = await budgetService.update(req.params.id, body);
  res.json(item);
}

export async function deleteBudget(req: AuthRequest, res: Response) {
  await budgetService.remove(req.params.id);
  res.status(204).send();
}

export async function budgetStatus(req: AuthRequest, res: Response) {
  const data = await budgetService.status(req.params.id);
  res.json({
    spend: data.spend,
    budget: data.budget.amount,
    thresholds: data.budget.notificationThresholds,
    start: data.start,
    end: data.end,
  });
}
