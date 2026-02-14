import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as controller from "../controllers/budgetController";

const router = Router();

router.get("/", requireAuth, controller.listBudgets);
router.post("/", requireAuth, controller.createBudget);
router.put("/:id", requireAuth, controller.updateBudget);
router.delete("/:id", requireAuth, controller.deleteBudget);
router.get("/:id/status", requireAuth, controller.budgetStatus);

export default router;
