import { logger } from "../utils/logger";
import "./syncWorker";
import "./recommendationWorker";
import "./actionWorker";
import "./budgetWorker";
import { startSchedulePoller } from "./schedulePoller";
import { startBudgetPoller } from "./budgetPoller";

startSchedulePoller();
startBudgetPoller();

logger.info("Workers started");
