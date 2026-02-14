import { Router } from "express";
import * as auth from "../controllers/authController";

const router = Router();

router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/otp/request", auth.requestOtp);
router.post("/otp/verify", auth.verifyOtp);

export default router;
