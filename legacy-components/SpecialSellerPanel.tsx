import React, { useEffect, useState } from "react";
import { Award, FlaskConical } from "lucide-react";
import { MallSimulationResult, simulateMallReward } from "../api/rewardsAdmin";

const TEST_AMOUNTS = [599, 1011, 3299, 5000, 10000, 69511];

export const SpecialSellerPanel: React.FC = () => {
  const [amount, setAmount] = useState(3299);
  const [simResult, setSimResult] = useState<MallSimulationResult | null>(null);
  const [simError, setSimError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    simulateMallReward(amount, true)
      .then((res) => {
        if (!cancelled) {
          setSimResult(res);
          setSimError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setSimError(err instanceof Error ? err.message : "Simulation failed");
      });
    return () => {
      cancelled = true;
    };
  }, [amount]);

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 16,
        padding: "20px 22px",
        border: "1px solid #eceef2",
        marginBottom: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Award size={18} color="#18181b" />
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>
            Special Seller Live Calculator (Independent 2x Engine)
          </h2>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {TEST_AMOUNTS.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setAmount(val)}
              style={{
                padding: "4px 12px",
                borderRadius: 999,
                border: "1px solid #e5e7eb",
                backgroundColor: amount === val ? "#18181b" : "#f9fafb",
                color: amount === val ? "#ffffff" : "#374151",
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              ₹{val.toLocaleString("en-IN")}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#374151" }}>
          <FlaskConical size={15} />
          Order Amount (₹):
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
            style={{
              padding: "8px 12px",
              borderRadius: 10,
              border: "1px solid #d1d5db",
              fontSize: 13,
              width: 140,
            }}
          />
        </label>

        {simError ? (
          <span style={{ fontSize: 12, color: "#dc2626" }}>{simError}</span>
        ) : simResult ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 20, fontSize: 13, color: "#111827" }}>
            <span>
              <strong>Multiplier:</strong> {simResult.cashbackMultiplier ?? 2}x
            </span>
            <span>
              <strong>CI Points:</strong>{" "}
              <span style={{ fontWeight: 700 }}>{simResult.ciPointsEarned.toLocaleString("en-IN")} pts</span>
            </span>
            <span>
              <strong>Cashback:</strong>{" "}
              <span style={{ color: "#16a34a", fontWeight: 700 }}>₹{simResult.cashbackEarned}</span>
            </span>
            <span>
              <strong>Effective Savings:</strong> ₹{simResult.effectiveSavings}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
