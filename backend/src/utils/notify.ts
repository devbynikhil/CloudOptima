import { logger } from "./logger";

export async function notifyBudget(message: string) {
  const webhook = process.env.SLACK_WEBHOOK;
  const fetchFn = (globalThis as any).fetch as
    | ((input: any, init?: any) => Promise<any>)
    | undefined;

  if (webhook && fetchFn) {
    try {
      await fetchFn(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message }),
      });
      return;
    } catch (err) {
      logger.warn({ err }, "Failed to send Slack webhook");
    }
  }

  logger.info({ message }, "Budget notification");
}
