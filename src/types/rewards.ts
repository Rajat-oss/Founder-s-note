export type RewardChannel = "CIKKAMALL" | "CIKKAPAY_CC" | "CIKKAPAY_UTILITY";

export type RewardTier = "STANDARD" | "PREMIUM" | "VIP" | "ELITE";

export interface RewardRule {
  id: string;
  channel: RewardChannel;
  slabCode: string;
  label: string;
  minAmount: number;
  maxAmount: number | null; // null = Infinity (no upper cap)
  cashbackMin: number;
  cashbackMax: number;
  ciPointsMin: number;
  ciPointsMax: number;
  multiplier: number; // 1 = standard, 2 = special seller
  tier: RewardTier;
  isActive: boolean;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  ruleId: string;
  slabCode: string;
  channel: RewardChannel;
  summary: string;
  updatedBy: string;
  timestamp: string;
}

export interface RewardsAnalytics {
  totalRewardsRupees: number;
  totalRewardsChange: number;
  mallCashbackRupees: number;
  mallCashbackChange: number;
  payCashbackRupees: number;
  payCashbackChange: number;
  ciPointsIssued: number;
  ciPointsChange: number;
  budgetUtilizationPercent: number;
  monthlySeries: { label: string; value: number; highlight?: boolean }[];
}
