import React from "react";
import { ArrowUpRight } from "lucide-react";

interface RewardsChartProps {
  series: { label: string; value: number; highlight?: boolean }[];
}

export const RewardsChart: React.FC<RewardsChartProps> = ({ series }) => {
  const maxVal = Math.max(...series.map((s) => s.value), 10000);
  const yTicks = ["10K", "8K", "4K", "2K", "0"];

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 16,
        padding: "20px 22px",
        border: "1px solid #eceef2",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minHeight: 260,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>
          Rewards Payout Trend
        </h2>
        <button
          aria-label="Expand chart"
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            border: "none",
            backgroundColor: "#f3f4f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#374151",
          }}
        >
          <ArrowUpRight size={15} />
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 180 }}>
        {/* Y-Axis */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: "100%",
            paddingBottom: 24,
            fontSize: 11,
            color: "#9ca3af",
            textAlign: "right",
            minWidth: 28,
          }}
        >
          {yTicks.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>

        {/* Bars */}
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: `repeat(${series.length}, 1fr)`,
            gap: 16,
            alignItems: "end",
            height: "100%",
          }}
        >
          {series.map((item) => {
            const heightPct = Math.max(12, Math.round((item.value / maxVal) * 100));
            return (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  height: "100%",
                  gap: 8,
                }}
              >
                <div
                  title={`${item.label}: ₹${item.value.toLocaleString("en-IN")}`}
                  style={{
                    width: "100%",
                    maxWidth: 44,
                    height: `${heightPct}%`,
                    borderRadius: 10,
                    background: item.highlight
                      ? "#71717a"
                      : "linear-gradient(180deg, #27272a 0%, #18181b 100%)",
                    transition: "height 0.3s ease",
                  }}
                />
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: item.highlight ? 600 : 400,
                    color: item.highlight ? "#111827" : "#6b7280",
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
