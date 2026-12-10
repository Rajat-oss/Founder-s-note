import React from "react";
import { ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";

interface ScheduleAndBudgetProps {
  budgetUtilizationPercent: number;
  activeRulesCount: number;
  totalRulesCount: number;
}

export const ScheduleAndBudget: React.FC<ScheduleAndBudgetProps> = ({
  budgetUtilizationPercent,
  activeRulesCount,
  totalRulesCount,
}) => {
  const days = [
    { day: "Tue", date: 17, active: false },
    { day: "Wed", date: 18, active: false },
    { day: "Thu", date: 19, active: true },
    { day: "Fri", date: 20, active: false },
    { day: "Sat", date: 21, active: false },
  ];

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (budgetUtilizationPercent / 100) * circumference;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Calendar / Active Window Card */}
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 16,
          padding: "18px 20px",
          border: "1px solid #eceef2",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <ChevronLeft size={16} color="#6b7280" />
          <span style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
            Active Rule Window
          </span>
          <ChevronRight size={16} color="#6b7280" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
          {days.map((d) => (
            <div
              key={d.date}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                padding: "10px 4px",
                borderRadius: 999,
                backgroundColor: d.active ? "#71717a" : "transparent",
                color: d.active ? "#ffffff" : "#111827",
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: d.active ? "#e4e4e7" : "#9ca3af",
                  fontWeight: 500,
                }}
              >
                {d.day}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{d.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Budget Utilization / Active Rules Ring */}
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 16,
          padding: "18px 20px",
          border: "1px solid #eceef2",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
            Budget Utilization
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
            <TrendingUp size={13} color="#22c55e" />
            <span style={{ color: "#22c55e", fontWeight: 600 }}>
              {activeRulesCount}/{totalRulesCount}
            </span>
            <span style={{ color: "#9ca3af" }}>slabs active</span>
          </div>
        </div>

        <div style={{ position: "relative", width: 64, height: 64 }}>
          <svg width="64" height="64" style={{ transform: "rotate(-90deg)" }}>
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="#f3f4f6"
              strokeWidth="6"
              fill="none"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="#52525b"
              strokeWidth="6"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
            />
          </svg>
          <span
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
              color: "#111827",
            }}
          >
            {budgetUtilizationPercent}%
          </span>
        </div>
      </div>
    </div>
  );
};
