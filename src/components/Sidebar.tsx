import React from "react";
import { LayoutDashboard, ShoppingBag, CreditCard, LogOut, Store, History } from "lucide-react";
import type { AdminUser } from "../rewards/types";

export type NavTab = "dashboard" | "mall" | "pay" | "sellers" | "versions";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  backendLive: boolean;
  liveVersion: number | null;
  user: AdminUser;
  onLogout: () => void;
}

const NAV: { id: NavTab; label: string; icon: React.ReactNode; group: string }[] = [
  { id: "dashboard", label: "Overview", icon: <LayoutDashboard size={18} />, group: "Monitor" },
  { id: "mall", label: "Cikka Mall", icon: <ShoppingBag size={18} />, group: "Reward settings" },
  { id: "pay", label: "Cikka Pay", icon: <CreditCard size={18} />, group: "Reward settings" },
  { id: "sellers", label: "Special sellers", icon: <Store size={18} />, group: "Reward settings" },
  { id: "versions", label: "Versions & audit", icon: <History size={18} />, group: "Governance" },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab, backendLive, liveVersion, user, onLogout }) => {
  const groups = [...new Set(NAV.map((n) => n.group))];
  return (
    <aside style={{ width: 240, minWidth: 240, background: "#fff", borderRight: "1px solid #eceef2", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "24px 16px", height: "100vh", position: "sticky", top: 0 }}>
      <div>
        <div style={{ padding: "0 12px 24px", fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>Founder Note</div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {groups.map((g) => (
            <React.Fragment key={g}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: 0.6, padding: "14px 14px 6px" }}>{g}</div>
              {NAV.filter((n) => n.group === g).map((item) => {
                const active = activeTab === item.id;
                return (
                  <button key={item.id} onClick={() => onSelectTab(item.id)}
                    style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 14px", borderRadius: 12, border: "none", background: active ? "#f3f4f6" : "transparent", color: active ? "#111827" : "#6b7280", fontWeight: active ? 600 : 500, fontSize: 14, textAlign: "left" }}>
                    <span style={{ color: active ? "#111827" : "#9ca3af", display: "flex" }}>{item.icon}</span>
                    {item.label}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ background: "linear-gradient(145deg, #27272a 0%, #18181b 100%)", color: "#fff", borderRadius: 16, padding: "14px", fontSize: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, marginBottom: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, background: backendLive ? "#22c55e" : "#ef4444" }} />
            {backendLive ? "Connected to backend" : "Backend unreachable"}
          </div>
          <div style={{ color: "#a1a1aa" }}>{liveVersion ? `Cikka app is on config v${liveVersion}` : "—"}</div>
        </div>
        <div style={{ padding: "0 6px", fontSize: 12 }}>
          <div style={{ fontWeight: 600 }}>{user.name || user.email}</div>
          <div style={{ color: "#9ca3af" }}>{user.role}</div>
        </div>
        <button onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", border: "none", background: "transparent", color: "#6b7280", fontSize: 13 }}>
          <LogOut size={16} /> Log out
        </button>
      </div>
    </aside>
  );
};
