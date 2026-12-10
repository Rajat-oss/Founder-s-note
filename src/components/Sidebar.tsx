import React from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Zap,
  History,
  Settings,
  HelpCircle,
  LogOut,
  Sparkles,
  Award,
} from "lucide-react";

export type NavTab = "dashboard" | "mall" | "special_seller" | "pay_cc" | "pay_utility" | "audit";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  backendLive: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  backendLive,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { id: "mall", label: "Cikka Mall", icon: <ShoppingBag size={18} /> },
    { id: "special_seller", label: "Special Seller", icon: <Award size={18} /> },
    { id: "pay_cc", label: "Cikka Pay (CC)", icon: <CreditCard size={18} /> },
    { id: "pay_utility", label: "Cikka Pay (Utility)", icon: <Zap size={18} /> },
    { id: "audit", label: "Audit Log", icon: <History size={18} /> },
  ];

  return (
    <aside
      style={{
        width: 240,
        minWidth: 240,
        backgroundColor: "#ffffff",
        borderRight: "1px solid #eceef2",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "24px 16px",
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      <div>
        {/* Brand */}
        <div
          style={{
            padding: "0 12px 28px",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#111827",
            }}
          >
            Founder Note
          </span>
        </div>

        {/* Navigation */}
        <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: "none",
                  backgroundColor: active ? "#f3f4f6" : "transparent",
                  color: active ? "#111827" : "#6b7280",
                  fontWeight: active ? 600 : 500,
                  fontSize: 14,
                  textAlign: "left",
                  transition: "all 0.15s ease",
                }}
              >
                <span style={{ color: active ? "#111827" : "#9ca3af", display: "flex" }}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom section */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Dark Status Card matching reference "Upgrade To Pro" */}
        <div
          style={{
            background: "linear-gradient(145deg, #27272a 0%, #18181b 100%)",
            color: "#ffffff",
            borderRadius: 16,
            padding: "16px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}>
            <Sparkles size={15} />
            <span>Cikka Sync</span>
          </div>
          <p style={{ fontSize: 11, color: "#a1a1aa", lineHeight: 1.4 }}>
            {backendLive
              ? "Connected to cikka-backend. Rule edits sync live to Cikka Mall & Pay."
              : "Offline baseline mode. Start cikka-backend to sync live."}
          </p>
          <div
            style={{
              backgroundColor: backendLive ? "#3f3f46" : "#52525b",
              color: "#ffffff",
              fontSize: 12,
              fontWeight: 600,
              textAlign: "center",
              padding: "7px 12px",
              borderRadius: 999,
            }}
          >
            {backendLive ? "Live Connected" : "Local Mode"}
          </div>
        </div>

        {/* Footer links */}
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 12px",
              border: "none",
              background: "transparent",
              color: "#6b7280",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <Settings size={16} /> Settings
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 12px",
              border: "none",
              background: "transparent",
              color: "#6b7280",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <HelpCircle size={16} /> Help Center
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 12px",
              border: "none",
              background: "transparent",
              color: "#6b7280",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </div>
    </aside>
  );
};
