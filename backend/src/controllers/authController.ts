import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as authService from "../services/authService";

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
});

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { email, password, name } = authSchema.parse(req.body);
    const payload = await authService.register(email, password, name);
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = authSchema
      .pick({ email: true, password: true })
      .parse(req.body);
    const payload = await authService.login(email, password);
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function requestOtp(req: Request, res: Response) {
  const schema = z.object({ email: z.string().email() });
  const { email } = schema.parse(req.body);
  // Demo stub
  res.json({ message: `OTP sent to ${email}` });
}

export async function verifyOtp(req: Request, res: Response) {
  const schema = z.object({ email: z.string().email(), otp: z.string() });
  schema.parse(req.body);
  res.json({ token: "demo-token" });
}
