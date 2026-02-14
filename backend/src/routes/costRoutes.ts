import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as controller from "../controllers/costController";

const router = Router();

router.get("/dashboard", requireAuth, controller.dashboard);
router.get("/anomalies", requireAuth, controller.anomalies);

export default router;
