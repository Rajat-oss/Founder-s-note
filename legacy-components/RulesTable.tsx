import React from "react";
import { Pencil, RefreshCw, ArrowUpRight } from "lucide-react";
import { RewardChannel, RewardRule } from "../types/rewards";

interface RulesTableProps {
  rules: RewardRule[];
  onEditRule: (rule: RewardRule) => void;
  onToggleActive: (rule: RewardRule) => void;
  onRefresh: () => void;
}

const CHANNEL_LABELS: Record<RewardChannel, string> = {
  CIKKAMALL: "Cikka Mall",
  CIKKAPAY_CC: "Cikka Pay · CC",
  CIKKAPAY_UTILITY: "Cikka Pay · Utility",
};

export const RulesTable: React.FC<RulesTableProps> = ({
  rules,
  onEditRule,
  onToggleActive,
  onRefresh,
}) => {
  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 16,
        padding: "20px 22px",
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
        <h2 style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>
          Active Reward Slabs (Cikka Mall & Cikka Pay)
        </h2>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={onRefresh}
            aria-label="Refresh rules"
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
            <RefreshCw size={14} />
          </button>
          <button
            aria-label="View all"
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
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #f3f4f6", color: "#9ca3af", fontSize: 12 }}>
              <th style={{ padding: "10px 8px", fontWeight: 500 }}>Channel & Slab</th>
              <th style={{ padding: "10px 8px", fontWeight: 500 }}>Slab ID</th>
              <th style={{ padding: "10px 8px", fontWeight: 500 }}>Order / Bill Range</th>
              <th style={{ padding: "10px 8px", fontWeight: 500 }}>Cashback</th>
              <th style={{ padding: "10px 8px", fontWeight: 500 }}>CI Points</th>
              <th style={{ padding: "10px 8px", fontWeight: 500 }}>Status</th>
              <th style={{ padding: "10px 8px", fontWeight: 500, textAlign: "right" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule) => {
              const rangeText =
                rule.maxAmount === null
                  ? `> ₹${(rule.minAmount - 1).toLocaleString("en-IN")}`
                  : `₹${rule.minAmount.toLocaleString("en-IN")} - ₹${rule.maxAmount.toLocaleString("en-IN")}`;
              const cashbackText =
                rule.cashbackMax === 0
                  ? "None (₹0)"
                  : rule.cashbackMin === rule.cashbackMax
                  ? `₹${rule.cashbackMin} flat`
                  : `₹${rule.cashbackMin} - ₹${rule.cashbackMax}`;
              const pointsText =
                rule.ciPointsMin === rule.ciPointsMax
                  ? `${rule.ciPointsMin} pts`
                  : `${rule.ciPointsMin} - ${rule.ciPointsMax} pts`;

              return (
                <tr
                  key={rule.id}
                  style={{
                    borderBottom: "1px solid #f9fafb",
                    fontSize: 13,
                    color: "#111827",
                  }}
                >
                  <td style={{ padding: "12px 8px" }}>
                    <div style={{ fontWeight: 600 }}>{rule.label}</div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>
                      {CHANNEL_LABELS[rule.channel]}
                      {rule.multiplier > 1 ? ` · ${rule.multiplier}x Special` : ""}
                    </div>
                  </td>
                  <td style={{ padding: "12px 8px", color: "#4b5563", fontWeight: 500 }}>
                    #{rule.slabCode}
                  </td>
                  <td style={{ padding: "12px 8px", color: "#374151" }}>{rangeText}</td>
                  <td style={{ padding: "12px 8px", fontWeight: 600 }}>{cashbackText}</td>
                  <td style={{ padding: "12px 8px", color: "#374151" }}>{pointsText}</td>
                  <td style={{ padding: "12px 8px" }}>
                    <button
                      onClick={() => onToggleActive(rule)}
                      style={{
                        padding: "4px 14px",
                        borderRadius: 999,
                        border: "none",
                        fontSize: 12,
                        fontWeight: 500,
                        backgroundColor: rule.isActive ? "#71717a" : "#e5e7eb",
                        color: rule.isActive ? "#ffffff" : "#4b5563",
                      }}
                    >
                      {rule.isActive ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td style={{ padding: "12px 8px", textAlign: "right" }}>
                    <button
                      onClick={() => onEditRule(rule)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "6px 12px",
                        borderRadius: 999,
                        border: "1px solid #e5e7eb",
                        backgroundColor: "#ffffff",
                        color: "#111827",
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      <Pencil size={12} />
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
