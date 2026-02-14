import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as controller from "../controllers/userController";

const router = Router();

router.get("/profile", requireAuth, controller.getProfile);
router.put("/profile", requireAuth, controller.updateProfile);

export default router;
