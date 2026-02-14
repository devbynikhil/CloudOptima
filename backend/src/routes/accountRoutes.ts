import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import * as controller from "../controllers/accountController";

const router = Router();

router.get("/", requireAuth, controller.listAccounts);
router.post("/", requireAuth, controller.createAccount);
router.put("/:id", requireAuth, controller.updateAccount);
router.delete("/:id", requireAuth, controller.deleteAccount);
router.post("/:id/sync", requireAuth, controller.triggerSync);

export default router;
