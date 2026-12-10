import { useCallback, useEffect, useMemo, useState } from "react";
import { Sidebar, NavTab } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { KpiCards } from "./components/KpiCards";
import { RewardsChart } from "./components/RewardsChart";
import { ScheduleAndBudget } from "./components/ScheduleAndBudget";
import { RulesTable } from "./components/RulesTable";
import { EditRuleModal } from "./components/EditRuleModal";
import { CikkaMallCalculator } from "./components/CikkaMallCalculator";
import { MallOrdersTable } from "./components/MallOrdersTable";
import { SpecialSellerPanel } from "./components/SpecialSellerPanel";
import { AuditLogEntry, MallOrder, RewardRule, RewardsAnalytics } from "./types/rewards";
import {
  fetchMallOrders,
  fetchRewardRules,
  fetchRewardsAnalytics,
  updateRewardRule,
} from "./api/rewardsAdmin";

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: "Dashboard",
  mall: "Cikka Mall Rewards",
  special_seller: "Special Seller Rewards",
  pay_cc: "Cikka Pay · Credit Card Slabs",
  pay_utility: "Cikka Pay · Utility Bill Slabs",
  audit: "Rewards Audit Log",
};

const EMPTY_ANALYTICS: RewardsAnalytics = {
  totalRewardsRupees: 0,
  totalRewardsChange: 0,
  mallCashbackRupees: 0,
  mallCashbackChange: 0,
  payCashbackRupees: 0,
  payCashbackChange: 0,
  ciPointsIssued: 0,
  ciPointsChange: 0,
  budgetUtilizationPercent: 0,
  monthlySeries: [],
};

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [timeframe, setTimeframe] = useState<"day" | "week" | "month" | "year">("month");
  const [searchQuery, setSearchQuery] = useState("");
  const [rules, setRules] = useState<RewardRule[]>([]);
  const [mallOrders, setMallOrders] = useState<MallOrder[]>([]);
  const [analytics, setAnalytics] = useState<RewardsAnalytics>(EMPTY_ANALYTICS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [backendLive, setBackendLive] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [editingRule, setEditingRule] = useState<RewardRule | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [rulesRes, analyticsRes, ordersRes] = await Promise.all([
        fetchRewardRules(),
        fetchRewardsAnalytics(timeframe),
        fetchMallOrders().catch(() => []),
      ]);
      setRules(rulesRes.rules);
      setAnalytics(analyticsRes.analytics);
      setMallOrders(ordersRes);
      setBackendLive(true);
      setApiError(null);
    } catch (err) {
      setBackendLive(false);
      setApiError(err instanceof Error ? err.message : "Unable to connect to cikka-backend");
    }
  }, [timeframe]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000); // Real-time 10s sync
    return () => clearInterval(interval);
  }, [loadData]);

  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      if (activeTab === "mall" && r.channel !== "CIKKAMALL") return false;
      if (activeTab === "special_seller" && !(r.channel === "CIKKAMALL" && (r.multiplier > 1 || r.slabCode === "MALL_SPECIAL"))) return false;
      if (activeTab === "pay_cc" && r.channel !== "CIKKAPAY_CC") return false;
      if (activeTab === "pay_utility" && r.channel !== "CIKKAPAY_UTILITY") return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.label.toLowerCase().includes(q) ||
        r.slabCode.toLowerCase().includes(q) ||
        r.channel.toLowerCase().includes(q)
      );
    });
  }, [rules, activeTab, searchQuery]);

  const handleSaveRule = async (updated: RewardRule) => {
    try {
      const res = await updateRewardRule(updated.id, updated);
      const saved = res.rule ?? updated;
      setRules((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
      setAuditLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          ruleId: saved.id,
          slabCode: saved.slabCode,
          channel: saved.channel,
          summary: `Updated #${saved.slabCode}: ₹${saved.cashbackMin}-₹${saved.cashbackMax} cashback, ${saved.ciPointsMin}-${saved.ciPointsMax} CI pts (${saved.isActive ? "Active" : "Paused"})`,
          updatedBy: "Founder Note",
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
      setBackendLive(true);
      setApiError(null);
      setEditingRule(null);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to save rule to backend");
    }
  };

  const handleToggleActive = async (rule: RewardRule) => {
    await handleSaveRule({
      ...rule,
      isActive: !rule.isActive,
      updatedAt: new Date().toISOString(),
    });
  };

  const activeRulesCount = rules.filter((r) => r.isActive).length;

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f3f4f6" }}>
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        backendLive={backendLive}
      />

      <main style={{ flex: 1, padding: "24px 28px", maxWidth: 1280, margin: "0 auto" }}>
        <TopBar
          title={TAB_TITLES[activeTab]}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
        />

        {apiError && (
          <div
            style={{
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              padding: "10px 16px",
              borderRadius: 12,
              fontSize: 13,
              marginBottom: 16,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>Backend offline: {apiError}. Start cikka-backend to sync live data.</span>
            <button
              onClick={loadData}
              style={{
                padding: "4px 12px",
                borderRadius: 999,
                border: "1px solid #fca5a5",
                backgroundColor: "#ffffff",
                color: "#991b1b",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Retry
            </button>
          </div>
        )}

        {activeTab === "dashboard" && (
          <>
            <KpiCards analytics={analytics} />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.8fr) minmax(280px, 1fr)",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <RewardsChart series={analytics.monthlySeries} />
              <ScheduleAndBudget
                budgetUtilizationPercent={analytics.budgetUtilizationPercent}
                activeRulesCount={activeRulesCount}
                totalRulesCount={rules.length}
              />
            </div>
          </>
        )}

        {activeTab === "mall" && (
          <>
            <CikkaMallCalculator />
            <MallOrdersTable orders={mallOrders} onRefresh={loadData} />
          </>
        )}

        {activeTab === "special_seller" && <SpecialSellerPanel />}

        {activeTab === "audit" ? (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: 16,
              padding: "20px 22px",
              border: "1px solid #eceef2",
            }}
          >
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>
              Recent Rule Changes
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {auditLogs.length === 0 ? (
                <p style={{ fontSize: 13, color: "#6b7280" }}>
                  No rule changes recorded in this session yet.
                </p>
              ) : (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 14px",
                      borderRadius: 12,
                      backgroundColor: "#f9fafb",
                      fontSize: 13,
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 600 }}>#{log.slabCode}</span>{" "}
                      <span style={{ color: "#374151" }}>— {log.summary}</span>
                    </div>
                    <span style={{ fontSize: 11, color: "#6b7280" }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <RulesTable
            rules={filteredRules}
            onEditRule={setEditingRule}
            onToggleActive={handleToggleActive}
            onRefresh={loadData}
          />
        )}
      </main>

      {editingRule && (
        <EditRuleModal
          rule={editingRule}
          onClose={() => setEditingRule(null)}
          onSave={handleSaveRule}
        />
      )}
    </div>
  );
}

export default App;
