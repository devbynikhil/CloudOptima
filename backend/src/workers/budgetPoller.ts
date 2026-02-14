import { logger } from "../utils/logger";
import { prisma } from "../db/client";
import { budgetQueue } from "./queues";

const BUDGET_POLL_MS = 6 * 60 * 60 * 1000; // every 6 hours

async function enqueueBudgetChecks() {
  const budgets = await prisma.budget.findMany({ select: { id: true } });

  for (const budget of budgets) {
    await budgetQueue.add(
      "budget-check",
      { budgetId: budget.id },
      { removeOnComplete: true, removeOnFail: true },
    );
  }
}

export function startBudgetPoller() {
  enqueueBudgetChecks().catch((err) =>
    logger.error({ err }, "budget poll error"),
  );
  setInterval(
    () =>
      enqueueBudgetChecks().catch((err) =>
        logger.error({ err }, "budget poll error"),
      ),
    BUDGET_POLL_MS,
  );
}
