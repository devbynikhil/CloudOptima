import { Response, NextFunction } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth";
import * as accountService from "../services/accountService";
import { syncQueue } from "../workers/queues";

const accountSchema = z.object({
  provider: z.string(),
  name: z.string(),
  credentials: z.record(z.any()),
});

export async function listAccounts(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const accounts = await accountService.listAccounts(req.user!.id);
    res.json(accounts);
  } catch (err) {
    next(err);
  }
}

export async function createAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const body = accountSchema.parse(req.body);
    const account = await accountService.createAccount(
      req.user!.id,
      body.provider,
      body.name,
      body.credentials,
    );
    res.status(201).json(account);
  } catch (err) {
    next(err);
  }
}

export async function updateAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const body = accountSchema.partial().parse(req.body);
    const account = await accountService.updateAccount(
      req.params.id,
      body.name,
      body.credentials,
    );
    res.json(account);
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    await accountService.deleteAccount(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function triggerSync(req: AuthRequest, res: Response) {
  await syncQueue.add("sync-account", {
    accountId: req.params.id,
    userId: req.user?.id,
  });
  res.json({ message: "Sync enqueued" });
}
