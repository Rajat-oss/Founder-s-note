import React from "react";
import { Search, Bell, Calendar } from "lucide-react";

interface TopBarProps {
  title: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  timeframe: "day" | "week" | "month" | "year";
  onTimeframeChange: (tf: "day" | "week" | "month" | "year") => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  searchQuery,
  onSearchChange,
  timeframe,
  onTimeframeChange,
}) => {
  const timeframes: { id: "day" | "week" | "month" | "year"; label: string }[] = [
    { id: "day", label: "Day" },
    { id: "week", label: "Week" },
    { id: "month", label: "Month" },
    { id: "year", label: "Year" },
  ];

  return (
    <header style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 20 }}>
      {/* Top Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#111827", letterSpacing: "-0.02em" }}>
          {title}
        </h1>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: 999,
              padding: "8px 16px",
              width: 260,
            }}
          >
            <Search size={15} color="#9ca3af" />
            <input
              type="text"
              placeholder="Search slabs, channels..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 13,
                color: "#111827",
                width: "100%",
              }}
            />
          </div>

          <button
            aria-label="Notifications"
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              border: "1px solid #e5e7eb",
              backgroundColor: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#4b5563",
            }}
          >
            <Bell size={16} />
          </button>

          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              backgroundColor: "#18181b",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 600,
            }}
            title="Founder Admin"
          >
            FN
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {timeframes.map((tf) => {
            const active = timeframe === tf.id;
            return (
              <button
                key={tf.id}
                onClick={() => onTimeframeChange(tf.id)}
                style={{
                  padding: "6px 16px",
                  borderRadius: 999,
                  border: active ? "1px solid #71717a" : "1px solid #e5e7eb",
                  backgroundColor: active ? "#71717a" : "#ffffff",
                  color: active ? "#ffffff" : "#4b5563",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {tf.label}
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: 999,
            padding: "6px 14px",
            fontSize: 12,
            color: "#374151",
            fontWeight: 500,
          }}
        >
          <Calendar size={14} color="#6b7280" />
          <span>Active Rules · Live</span>
        </div>
      </div>
    </header>
  );
};
