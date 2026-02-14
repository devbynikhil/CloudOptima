import cronParser from "cron-parser";
import { logger } from "../utils/logger";
import { prisma } from "../db/client";
import { actionQueue } from "./queues";

const POLL_MS = 60 * 1000;

async function processSchedules() {
  const now = new Date();
  const schedules = await prisma.scheduledAction.findMany({
    where: { enabled: true },
  });

  for (const sched of schedules) {
    // If never scheduled, set nextRun to now so it triggers once immediately
    if (!sched.nextRun) {
      const next = computeNext(sched.scheduleCron, sched.timezone, now);
      await prisma.scheduledAction.update({
        where: { id: sched.id },
        data: { nextRun: next },
      });
      continue;
    }

    if (sched.nextRun <= now) {
      await actionQueue.add("scheduled-action", {
        accountId: sched.accountId,
        resourceId: sched.resourceId,
        actionType: sched.actionType,
      });

      const next = computeNext(sched.scheduleCron, sched.timezone, now);
      await prisma.scheduledAction.update({
        where: { id: sched.id },
        data: { lastRun: now, nextRun: next },
      });
    }
  }
}

function computeNext(cron: string, tz: string | null, base: Date) {
  try {
    const it = cronParser.parseExpression(cron, {
      tz: tz || undefined,
      currentDate: base,
    });
    return it.next().toDate();
  } catch (err) {
    logger.warn({ err, cron }, "Failed to parse cron; using +1h fallback");
    return new Date(base.getTime() + 60 * 60 * 1000);
  }
}

export function startSchedulePoller() {
  // run immediately then on interval
  processSchedules().catch((err) =>
    logger.error({ err }, "schedule poll error"),
  );
  setInterval(
    () =>
      processSchedules().catch((err) =>
        logger.error({ err }, "schedule poll error"),
      ),
    POLL_MS,
  );
}
