export type Account = {
  id: string;
  provider: string;
  name: string;
  lastSync: string | null;
  isActive: boolean;
};

export type DashboardResponse = {
  total: number;
  byService: Array<{ service: string | null; _sum: { amount: number | null } }>;
  daily: Array<{ date: string; amount: number }>;
};

export type Resource = {
  id: string;
  accountId: string;
  resourceId: string;
  resourceType: string;
  region: string | null;
  state: string | null;
  estimatedCost: number | null;
  tags: Record<string, string> | null;
  specifications: Record<string, unknown> | null;
};

export type Recommendation = {
  id: string;
  accountId: string;
  resourceId?: string | null;
  type: string;
  title: string;
  description: string;
  potentialSavings?: number | null;
  status: string;
};

export type Schedule = {
  id: string;
  accountId: string;
  resourceId?: string | null;
  actionType: string;
  scheduleCron: string;
  timezone: string;
  enabled: boolean;
  nextRun?: string | null;
};

export type Budget = {
  id: string;
  name: string;
  amount: number;
  currency?: string | null;
  period?: string | null;
  notificationThresholds?: number[];
  accountId?: string | null;
  spent?: number;
  start?: string | null;
  end?: string | null;
};

export type UserProfile = {
  id: string;
  email: string;
  name?: string | null;
  role: string;
};
