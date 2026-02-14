import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as controller from "../controllers/recommendationController";

const router = Router();

router.get("/", requireAuth, controller.listRecommendations);
router.post("/:id/apply", requireAuth, controller.applyRecommendation);
router.post("/:id/dismiss", requireAuth, controller.dismissRecommendation);

export default router;
