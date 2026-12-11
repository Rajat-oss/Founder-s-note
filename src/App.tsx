import { useCallback, useEffect, useState } from "react";
import { Sidebar, NavTab } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { KpiCards } from "./components/KpiCards";
import { RewardsChart } from "./components/RewardsChart";
import { ScheduleAndBudget } from "./components/ScheduleAndBudget";
import { LiveStatus } from "./components/LiveStatus";
import { DraftBar } from "./components/DraftBar";
import { Banner, Button } from "./components/ui";
import { MallSettings } from "./pages/MallSettings";
import { PaySettings } from "./pages/PaySettings";
import { SellersPage } from "./pages/SellersPage";
import { VersionsPage } from "./pages/VersionsPage";
import { LoginPage } from "./pages/LoginPage";
import { WorkspaceProvider, useWorkspace } from "./state/workspace";
import { RewardsAnalytics } from "./types/rewards";
import type { AdminUser } from "./rewards/types";
import { fetchRewardsAnalytics, session, setUnauthorizedHandler } from "./api/rewardsAdmin";

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: "Overview",
  mall: "Cikka Mall rewards",
  pay: "Cikka Pay rewards",
  sellers: "Special sellers",
  versions: "Versions & audit",
};

const EMPTY_ANALYTICS: RewardsAnalytics = {
  totalRewardsRupees: 0, totalRewardsChange: 0, mallCashbackRupees: 0, mallCashbackChange: 0,
  payCashbackRupees: 0, payCashbackChange: 0, ciPointsIssued: 0, ciPointsChange: 0,
  budgetUtilizationPercent: 0, monthlySeries: [],
};

const EDIT_ROLES = ["SUPER_ADMIN", "REWARDS_MANAGER"];
const PUBLISH_ROLES = ["SUPER_ADMIN"];

export function App() {
  const [user, setUser] = useState<AdminUser | null>(session.user());
  useEffect(() => setUnauthorizedHandler(() => setUser(null)), []);

  if (!user || !session.token()) return <LoginPage onLogin={setUser} />;
  return (
    <WorkspaceProvider>
      <Shell user={user} onLogout={() => { session.clear(); setUser(null); }} />
    </WorkspaceProvider>
  );
}

function Shell({ user, onLogout }: { user: AdminUser; onLogout: () => void }) {
  const ws = useWorkspace();
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [timeframe, setTimeframe] = useState<"day" | "week" | "month" | "year">("month");
  const [analytics, setAnalytics] = useState<RewardsAnalytics>(EMPTY_ANALYTICS);
  const [backendLive, setBackendLive] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const role = String(user.role || "").toUpperCase();
  const canEdit = EDIT_ROLES.includes(role);
  const canPublish = PUBLISH_ROLES.includes(role);

  const loadAnalytics = useCallback(async () => {
    try {
      setAnalytics(await fetchRewardsAnalytics(timeframe));
      setBackendLive(true); setApiError(null);
    } catch (err) {
      setBackendLive(false);
      setApiError(err instanceof Error ? err.message : "Unable to reach cikka-backend");
    }
  }, [timeframe]);

  useEffect(() => {
    loadAnalytics();
    const t = setInterval(loadAnalytics, 30_000);
    return () => clearInterval(t);
  }, [loadAnalytics]);

  const selectTab = (t: NavTab) => {
    if (ws.dirty && (t === "dashboard" || t === "versions" || t === "sellers") &&
      !confirm("You have unsaved draft changes. Leave this page? (They stay in memory until you reload.)")) return;
    setActiveTab(t);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f3f4f6" }}>
      <Sidebar activeTab={activeTab} onSelectTab={selectTab} backendLive={backendLive} liveVersion={ws.live?.version ?? null} user={user} onLogout={onLogout} />

      <main style={{ flex: 1, padding: "24px 28px", maxWidth: 1360, margin: "0 auto", minWidth: 0 }}>
        <TopBar title={TAB_TITLES[activeTab]} timeframe={timeframe} onTimeframeChange={setTimeframe} />

        {(apiError || ws.error) && (
          <div style={{ marginBottom: 16 }}>
            <Banner tone="red" action={<Button size="sm" onClick={() => { loadAnalytics(); ws.reload(); }}>Retry</Button>}>
              {ws.error || apiError}
            </Banner>
          </div>
        )}

        {ws.loading && !ws.live ? (
          <p style={{ color: "#6b7280", fontSize: 14 }}>Loading reward config…</p>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <>
                <KpiCards analytics={analytics} />
                <LiveStatus canPublish={canPublish} />
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.8fr) minmax(280px, 1fr)", gap: 16, marginBottom: 20 }}>
                  <RewardsChart series={analytics.monthlySeries} />
                  <ScheduleAndBudget
                    budgetUtilizationPercent={analytics.budgetUtilizationPercent}
                    activeRulesCount={(ws.live?.config.mall.cashbackSlabs.length ?? 0) + (ws.live?.config.pay.creditCard.slabs.length ?? 0) + (ws.live?.config.pay.utility.slabs.length ?? 0)}
                    totalRulesCount={(ws.live?.config.mall.cashbackSlabs.length ?? 0) + (ws.live?.config.pay.creditCard.slabs.length ?? 0) + (ws.live?.config.pay.utility.slabs.length ?? 0)}
                  />
                </div>
              </>
            )}

            {(activeTab === "mall" || activeTab === "pay") && <DraftBar canEdit={canEdit} canPublish={canPublish} />}
            {activeTab === "mall" && <MallSettings />}
            {activeTab === "pay" && <PaySettings />}
            {activeTab === "sellers" && <SellersPage canPublish={canPublish} />}
            {activeTab === "versions" && <VersionsPage canPublish={canPublish} />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
