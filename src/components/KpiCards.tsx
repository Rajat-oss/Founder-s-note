import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { RewardsAnalytics } from "../types/rewards";

interface KpiCardsProps {
  analytics: RewardsAnalytics;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ analytics }) => {
  const cards = [
    {
      title: "Total Rewards Distributed",
      value: `₹${analytics.totalRewardsRupees.toLocaleString("en-IN")}`,
      change: analytics.totalRewardsChange,
      dark: true,
    },
    {
      title: "Cikka Mall Cashback",
      value: `₹${analytics.mallCashbackRupees.toLocaleString("en-IN")}`,
      change: analytics.mallCashbackChange,
      dark: false,
    },
    {
      title: "Cikka Pay Cashback",
      value: `₹${analytics.payCashbackRupees.toLocaleString("en-IN")}`,
      change: analytics.payCashbackChange,
      dark: false,
    },
    {
      title: "CI Points Issued (6 pts = ₹1)",
      value: analytics.ciPointsIssued.toLocaleString("en-IN"),
      change: analytics.ciPointsChange,
      dark: false,
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        gap: 16,
        marginBottom: 20,
      }}
    >
      {cards.map((card) => {
        const isPositive = card.change >= 0;
        return (
          <div
            key={card.title}
            style={{
              background: card.dark
                ? "linear-gradient(145deg, #27272a 0%, #18181b 100%)"
                : "#ffffff",
              color: card.dark ? "#ffffff" : "#111827",
              borderRadius: 16,
              padding: "18px 20px",
              border: card.dark ? "none" : "1px solid #eceef2",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 500,
                color: card.dark ? "#d4d4d8" : "#6b7280",
              }}
            >
              {card.title}
            </span>
            <span
              style={{
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              {card.value}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  color: isPositive ? "#22c55e" : "#ef4444",
                  fontWeight: 600,
                }}
              >
                {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {Math.abs(card.change)}%
              </span>
              <span style={{ color: card.dark ? "#a1a1aa" : "#9ca3af" }}>
                from last period
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
