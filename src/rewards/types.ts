// Mirrors cikka-backend/src/rewards/rewardConfig.schema.ts (zod schema is authoritative on the server).
export interface CashbackSlab {
  min: number;
  max: number | null;
  cashbackMin: number;
  cashbackMax: number;
  cashbackDefault: number;
  label?: string;
}

export interface PayChannelConfig {
  enabled: boolean;
  minAmount: number;
  ciPointsPerRupeePaid: number;
  slabs: CashbackSlab[];
}

export interface RewardConfig {
  global: {
    ciPointsPerRupee: 6;
    productGstPercent: number;
    servicesGstPercent: number;
    killSwitch: { mall: boolean; pay: boolean };
  };
  mall: {
    enabled: boolean;
    buyerPlatformFee: number;
    sellerPlatformFeePerItem: number;
    successChargePercentOfGsv: number;
    shippingPerItemDefault: number;
    tdsPercentOfGross: number;
    tcsPercentOfNetBase: number;
    defaultCommissionPercentOfNetBase: number;
    specialCommissionPercentOfNetBase: number;
    rewardRatePercent: { normal: number; special: number };
    specialSellerCashbackMultiplier: number;
    cashbackSlabs: CashbackSlab[];
    rewardHoldDays: number;
    perUserMonthlyCapRupees: number | null;
    redemptionMallCommissionPercent: number;
  };
  pay: {
    creditCard: PayChannelConfig;
    utility: PayChannelConfig;
    perUserMonthlyCapRupees: number | null;
    tierThresholds: { premium: number; vip: number };
  };
  budget: {
    monthlyRewardBudgetRupees: number | null;
    alertAtPercent: number;
    hardStopAtPercent: number;
  };
}

export type VersionStatus = "DRAFT" | "PENDING_APPROVAL" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";

export interface ConfigVersion {
  id: string;
  version: number;
  status: VersionStatus;
  config?: RewardConfig;
  changeNote: string;
  effectiveFrom: string | null;
  createdById: string;
  createdByEmail: string | null;
  approvedById: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  diffFromLive?: DiffEntry[];
}

export interface DiffEntry { path: string; from: unknown; to: unknown }

export interface GuardrailScenario {
  name: string; gsv: number; sellerPayout: number; retained: number;
  rewardRupees: number; cashback: number; marginAfterPoints: number;
}
export interface GuardrailReport {
  scenarios: GuardrailScenario[];
  losingScenarios: GuardrailScenario[];
  negativeSellerPayout: GuardrailScenario[];
}

export interface SimulationReport {
  days: number;
  sample: { orders: number; billPayments: number };
  current: { mallCashback: number; mallPoints: number; payCashback: number; payPoints: number; totalCostRupees: number };
  candidate: { mallCashback: number; mallPoints: number; payCashback: number; payPoints: number; totalCostRupees: number };
  deltaCostRupees: number;
  guardrails: GuardrailReport;
  diffFromLive: DiffEntry[];
}

export interface AuditEntry {
  id: string; versionId: string | null; version: number | null; adminId: string; adminEmail: string | null;
  action: string; summary: string; diff: DiffEntry[] | null; ip: string | null; createdAt: string;
}

export interface AdminUser { id: string; email: string; name: string; role: string }
