import { Response } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth";
import * as scheduleService from "../services/scheduleService";

const scheduleSchema = z.object({
  accountId: z.string(),
  resourceId: z.string().optional(),
  actionType: z.string(),
  scheduleCron: z.string(),
  timezone: z.string().optional(),
  enabled: z.boolean().optional(),
});

export async function listSchedules(req: AuthRequest, res: Response) {
  const items = await scheduleService.list(req.user!.id);
  res.json({ items });
}

export async function createSchedule(req: AuthRequest, res: Response) {
  const body = scheduleSchema.parse(req.body);
  const item = await scheduleService.create({ ...body, userId: req.user!.id });
  res.status(201).json(item);
}

export async function updateSchedule(req: AuthRequest, res: Response) {
  const body = scheduleSchema.partial().parse(req.body);
  const item = await scheduleService.update(req.params.id, body);
  res.json(item);
}

export async function deleteSchedule(req: AuthRequest, res: Response) {
  await scheduleService.remove(req.params.id);
  res.status(204).send();
}
