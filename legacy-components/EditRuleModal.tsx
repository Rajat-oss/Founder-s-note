import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { RewardRule } from "../types/rewards";
import { simulateMallReward } from "../api/rewardsAdmin";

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
  const [sampleAmount, setSampleAmount] = useState(1299);
  const [previewCiPoints, setPreviewCiPoints] = useState<number | null>(null);
  const [previewCashback, setPreviewCashback] = useState<number | null>(null);

  const isMall = rule.channel === "CIKKAMALL";
  const mult = Number(multiplier) || 1;
  const isSpecial = mult > 1 || rule.slabCode === "MALL_SPECIAL";

  useEffect(() => {
    if (!isMall) {
      setPreviewCiPoints(Math.floor((Number(ciPointsMin) || 0) * mult));
      setPreviewCashback(Math.round((Number(cashbackMin) || 0) * mult * 100) / 100);
      return;
    }
    let cancelled = false;
    simulateMallReward(sampleAmount, isSpecial)
      .then((res) => {
        if (!cancelled) {
          setPreviewCiPoints(res.ciPointsEarned);
          setPreviewCashback(res.cashbackEarned);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewCiPoints(null);
          setPreviewCashback(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isMall, sampleAmount, isSpecial, ciPointsMin, cashbackMin, mult]);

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

          {/* Live Example Preview */}
          <div
            style={{
              backgroundColor: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              padding: "12px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>
                Example Check (Test Amount ₹)
              </span>
              <input
                type="number"
                min={0}
                value={sampleAmount}
                onChange={(e) => setSampleAmount(Math.max(0, Number(e.target.value) || 0))}
                style={{
                  padding: "5px 10px",
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  fontSize: 13,
                  width: 110,
                  textAlign: "right",
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#374151" }}>
              <span>
                Cashback:{" "}
                <strong style={{ color: "#16a34a" }}>
                  {previewCashback !== null ? `₹${previewCashback}` : "..."}
                </strong>
              </span>
              <span>
                CI Points:{" "}
                <strong style={{ color: "#111827" }}>
                  {previewCiPoints !== null ? `${previewCiPoints.toLocaleString("en-IN")} pts` : "Calculating..."}
                </strong>
              </span>
            </div>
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
