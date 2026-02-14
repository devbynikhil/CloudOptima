import { Response } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth";
import * as resourceService from "../services/resourceService";

export async function listResources(req: AuthRequest, res: Response) {
  const schema = z.object({
    accountId: z.string().optional(),
    type: z.string().optional(),
    state: z.string().optional(),
    region: z.string().optional(),
    page: z.coerce.number().optional(),
    pageSize: z.coerce.number().optional(),
  });
  const query = schema.parse(req.query);
  const data = await resourceService.listResources(query);
  res.json(data);
}

export async function idleResources(req: AuthRequest, res: Response) {
  const schema = z.object({ accountId: z.string().optional() });
  const query = schema.parse(req.query);
  const items = await resourceService.listIdle(query.accountId);
  res.json({ items });
}
