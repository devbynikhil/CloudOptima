import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as controller from "../controllers/scheduleController";

const router = Router();

router.get("/", requireAuth, controller.listSchedules);
router.post("/", requireAuth, controller.createSchedule);
router.put("/:id", requireAuth, controller.updateSchedule);
router.delete("/:id", requireAuth, controller.deleteSchedule);

export default router;
