import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { logger } from "../utils/logger";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  logger.error(err);
  if (err instanceof ZodError) {
    return res
      .status(400)
      .json({ message: "Validation error", issues: err.flatten() });
  }
  const status = (err as any).status || 500;
  const message = status >= 500 ? "Internal server error" : err.message;
  return res.status(status).json({ message });
}
