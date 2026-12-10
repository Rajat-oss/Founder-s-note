import React, { useState } from "react";
import { X } from "lucide-react";
import { RewardRule } from "../types/rewards";

interface EditRuleModalProps {
  rule: RewardRule;
  onClose: () => void;
  onSave: (updated: RewardRule) => void;
}

export const EditRuleModal: React.FC<EditRuleModalProps> = ({
  rule,
  onClose,
  onSave,
}) => {
  const [cashbackMin, setCashbackMin] = useState(rule.cashbackMin);
  const [cashbackMax, setCashbackMax] = useState(rule.cashbackMax);
  const [ciPointsMin, setCiPointsMin] = useState(rule.ciPointsMin);
  const [ciPointsMax, setCiPointsMax] = useState(rule.ciPointsMax);
  const [multiplier, setMultiplier] = useState(rule.multiplier);
  const [isActive, setIsActive] = useState(rule.isActive);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...rule,
      cashbackMin: Number(cashbackMin),
      cashbackMax: Number(cashbackMax),
      ciPointsMin: Number(ciPointsMin),
      ciPointsMax: Number(ciPointsMax),
      multiplier: Number(multiplier) || 1,
      isActive,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(17, 24, 39, 0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        padding: 16,
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 18,
          width: "100%",
          maxWidth: 460,
          padding: 24,
          boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
          }}
        >
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>
              Edit Reward Slab #{rule.slabCode}
            </h3>
            <p style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{rule.label}</p>
          </div>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "#f3f4f6",
              borderRadius: "50%",
              width: 30,
              height: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#374151" }}>
              Cashback Min (₹)
              <input
                type="number"
                min={0}
                value={cashbackMin}
                onChange={(e) => setCashbackMin(Number(e.target.value))}
                style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#374151" }}>
              Cashback Max (₹)
              <input
                type="number"
                min={0}
                value={cashbackMax}
                onChange={(e) => setCashbackMax(Number(e.target.value))}
                style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
              />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#374151" }}>
              CI Points Min
              <input
                type="number"
                min={0}
                value={ciPointsMin}
                onChange={(e) => setCiPointsMin(Number(e.target.value))}
                style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#374151" }}>
              CI Points Max
              <input
                type="number"
                min={0}
                value={ciPointsMax}
                onChange={(e) => setCiPointsMax(Number(e.target.value))}
                style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
              />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "center" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#374151" }}>
              Multiplier (e.g. 2x Special Seller)
              <input
                type="number"
                min={1}
                step={0.5}
                value={multiplier}
                onChange={(e) => setMultiplier(Number(e.target.value))}
                style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
              />
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginTop: 16 }}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Slab Active
            </label>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                border: "1px solid #e5e7eb",
                backgroundColor: "#ffffff",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                border: "none",
                backgroundColor: "#18181b",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Save & Sync
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
