import { MallOrder, RewardRule, RewardsAnalytics } from "../types/rewards";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

export async function fetchRewardRules(): Promise<{ rules: RewardRule[]; live: boolean }> {
  const res = await fetch(`${API_BASE}/admin/rewards/rules`, {
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch reward rules (HTTP ${res.status})`);
  }
  const data = await res.json();
  return { rules: Array.isArray(data.rules) ? data.rules : [], live: true };
}

export async function updateRewardRule(
  ruleId: string,
  patch: Partial<RewardRule>
): Promise<{ rule: RewardRule | null; live: boolean }> {
  const res = await fetch(`${API_BASE}/admin/rewards/rules/${ruleId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) {
    throw new Error(`Failed to update reward rule (HTTP ${res.status})`);
  }
  const data = await res.json();
  return { rule: data.rule ?? null, live: true };
}

export async function fetchRewardsAnalytics(
  range: "day" | "week" | "month" | "year"
): Promise<{ analytics: RewardsAnalytics; live: boolean }> {
  const res = await fetch(`${API_BASE}/admin/rewards/analytics?range=${range}`, {
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch analytics (HTTP ${res.status})`);
  }
  const data = await res.json();
  return { analytics: data.analytics, live: true };
}

export async function fetchMallOrders(): Promise<MallOrder[]> {
  const res = await fetch(`${API_BASE}/admin/rewards/mall-orders`, {
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch mall orders (HTTP ${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data.orders) ? data.orders : [];
}

export async function createRewardRule(
  rule: Omit<RewardRule, "id" | "updatedAt">
): Promise<RewardRule> {
  const res = await fetch(`${API_BASE}/admin/rewards/rules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(rule),
  });
  if (!res.ok) throw new Error(`Failed to create rule (HTTP ${res.status})`);
  const data = await res.json();
  return data.rule;
}

export async function deleteRewardRule(ruleId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/rewards/rules/${ruleId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Failed to delete rule (HTTP ${res.status})`);
}

export interface MallSimulationResult {
  orderAmount: number;
  cashbackEarned: number;
  cashbackRange?: [number, number];
  isSpecialSeller?: boolean;
  cashbackMultiplier?: number;
  ciPointsEarned: number;
  effectiveSavings: number;
  status: string;
}

export async function simulateMallReward(
  orderAmount: number,
  isSpecialSeller: boolean
): Promise<MallSimulationResult> {
  const res = await fetch(`${API_BASE}/admin/rewards/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderAmount, isSpecialSeller }),
  });
  if (!res.ok) throw new Error(`Failed to simulate reward (HTTP ${res.status})`);
  const data = await res.json();
  return data.simulation;
}
