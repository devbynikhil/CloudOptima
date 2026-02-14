import { Worker, Job } from "bullmq";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { notifyBudget } from "../utils/notify";
import { status as budgetStatus } from "../services/budgetService";

type BudgetJobData = {
  budgetId: string;
};

async function handleBudget(job: Job<BudgetJobData>) {
  const { budgetId } = job.data;

  try {
    const { budget, spend, start, end } = await budgetStatus(budgetId);
    const thresholds = budget.notificationThresholds?.length
      ? budget.notificationThresholds
      : [80];
    const percent = budget.amount ? (spend / budget.amount) * 100 : 0;
    const shouldNotify = thresholds.some((t) => percent >= t);

    logger.info(
      { budgetId, spend, percent, thresholds },
      "Budget check evaluated",
    );

    if (!shouldNotify) return;

    const startStr = start.toISOString().slice(0, 10);
    const endStr = end.toISOString().slice(0, 10);
    const thresholdsStr = thresholds.map((t) => `${t}%`).join(", ");
    await notifyBudget(
      `Budget '${budget.name}' spent $${spend.toFixed(
        2,
      )} (${percent.toFixed(1)}% of $${budget.amount}) for period ${startStr} - ${endStr}. Thresholds: ${thresholdsStr}`,
    );
  } catch (err) {
    logger.error({ err, budgetId }, "Budget check failed");
  }
}

export const budgetWorker = new Worker(
  "budgetQueue",
  async (job: Job<BudgetJobData>) => handleBudget(job),
  { connection: { url: env.redisUrl } },
);
