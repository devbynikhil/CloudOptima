import { Router } from "express";
import authRoutes from "./authRoutes";
import accountRoutes from "./accountRoutes";
import costRoutes from "./costRoutes";
import resourceRoutes from "./resourceRoutes";
import recommendationRoutes from "./recommendationRoutes";
import scheduleRoutes from "./scheduleRoutes";
import budgetRoutes from "./budgetRoutes";
import userRoutes from "./userRoutes";
import { apiLimiter } from "../middleware/rateLimit";

const router = Router();

router.use(apiLimiter);
router.use("/auth", authRoutes);
router.use("/accounts", accountRoutes);
router.use("/costs", costRoutes);
router.use("/resources", resourceRoutes);
router.use("/recommendations", recommendationRoutes);
router.use("/schedules", scheduleRoutes);
router.use("/budgets", budgetRoutes);
router.use("/user", userRoutes);

export default router;
