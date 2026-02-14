import { Response } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth";
import * as userService from "../services/userService";

export async function getProfile(req: AuthRequest, res: Response) {
  const profile = await userService.getProfile(req.user!.id);
  res.json(profile);
}

export async function updateProfile(req: AuthRequest, res: Response) {
  const schema = z.object({ name: z.string().nullable().optional() });
  const body = schema.parse(req.body);
  const profile = await userService.updateProfile(req.user!.id, body);
  res.json(profile);
}
