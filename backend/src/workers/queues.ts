import { Queue } from "bullmq";
import { env } from "../config/env";

const connection = { connection: { url: env.redisUrl } };

export const syncQueue = new Queue("syncQueue", connection);
export const recommendationQueue = new Queue("recommendationQueue", connection);
export const actionQueue = new Queue("actionQueue", connection);
export const budgetQueue = new Queue("budgetQueue", connection);
