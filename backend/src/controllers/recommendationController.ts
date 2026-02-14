import { Response } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth";
import * as recommendationService from "../services/recommendationService";

export async function listRecommendations(req: AuthRequest, res: Response) {
  const schema = z.object({
    accountId: z.string().optional(),
    status: z.string().optional(),
  });
  const query = schema.parse(req.query);
  const items = await recommendationService.list(query.accountId, query.status);
  res.json({ items });
}

export async function applyRecommendation(req: AuthRequest, res: Response) {
  await recommendationService.apply(req.params.id);
  res.json({ message: "Apply queued" });
}

export async function dismissRecommendation(req: AuthRequest, res: Response) {
  await recommendationService.dismiss(req.params.id);
  res.json({ message: "Dismissed" });
}
