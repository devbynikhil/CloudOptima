import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as controller from "../controllers/resourceController";

const router = Router();

router.get("/", requireAuth, controller.listResources);
router.get("/idle", requireAuth, controller.idleResources);

export default router;
