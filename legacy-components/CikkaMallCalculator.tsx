import React, { useEffect, useMemo, useState } from "react";
import { Calculator, FlaskConical } from "lucide-react";
import { MallSimulationResult, simulateMallReward } from "../api/rewardsAdmin";

function q(x: number): number {
  return Math.round((Number(x) + Number.EPSILON) * 100) / 100;
}

function fmt(val: number): string {
  return "₹" + Number(val).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const CikkaMallCalculator: React.FC = () => {
  const [gsvUnit, setGsvUnit] = useState(1000);
  const [qty, setQty] = useState(1);
  const [commPct, setCommPct] = useState(15);
  const [rewardPct, setRewardPct] = useState(2);
  const [shipBaseUnit, setShipBaseUnit] = useState(55);
  const [mallCommPct, setMallCommPct] = useState(22);

  // Live Backend Reward Tester state
  const [testAmount, setTestAmount] = useState(599);
  const [testSpecial, setTestSpecial] = useState(false);
  const [simResult, setSimResult] = useState<MallSimulationResult | null>(null);
  const [simError, setSimError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    simulateMallReward(testAmount, testSpecial)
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
  }, [testAmount, testSpecial]);

  // Global rates from Calculation/index.html
  const productGstRate = 0.18;
  const servicesGstRate = 0.18;
  const sellerPlatUnit = 15.0;
  const buyerPlatFee = 9.99;
  const successFeeRate = 0.02;
  const tdsRate = 0.001;
  const tcsRate = 0.005;
  const ptsPerRupee = 6;

  const calc = useMemo(() => {
    const totalGsv = q(gsvUnit * qty);
    const netBasePrice = q(totalGsv / (1 + productGstRate));

    const commBase = q(netBasePrice * (commPct / 100));
    const commGst = q(commBase * servicesGstRate);
    const commTotal = q(commBase + commGst);

    const shipBase = q(shipBaseUnit * qty);
    const shipGst = q(shipBase * servicesGstRate);
    const shipTotal = q(shipBase + shipGst);

    const successBase = q(totalGsv * successFeeRate);
    const successGst = q(successBase * servicesGstRate);
    const successTotal = q(successBase + successGst);

    const platBase = q(sellerPlatUnit * qty);
    const platGst = q(platBase * servicesGstRate);
    const platTotal = q(platBase + platGst);

    const tdsVal = q(totalGsv * tdsRate);
    const tcsVal = q(netBasePrice * tcsRate);
    const taxTotal = q(tdsVal + tcsVal);

    const totalDeductions = q(commTotal + shipTotal + successTotal + platTotal + taxTotal);
    const netSellerPayout = q(totalGsv - totalDeductions);

    const buyerGst = q(buyerPlatFee * servicesGstRate);
    const buyerTotalPaid = q(totalGsv + buyerPlatFee + buyerGst);

    // Exact Points Accrual from Calculation/index.html
    const rewardRupees = q(totalGsv * (rewardPct / 100));
    const pointsEarned = Math.floor(rewardRupees * ptsPerRupee);

    // Cikka Ledger & Margin
    const gwFee = q(buyerTotalPaid * 0.02);
    const gwGst = q(gwFee * servicesGstRate);
    const gstCollected = q(commGst + successGst + platGst + shipGst + buyerGst);
    const itcClaimed = q(shipGst + gwGst);
    const netGstGovt = q(gstCollected - itcClaimed);
    const courierTotal = q(shipBase + shipGst);
    const cashOut = q(netSellerPayout + tdsVal + tcsVal + gwFee + gwGst + courierTotal + netGstGovt);
    const cikkaRetained = q(buyerTotalPaid - cashOut);
    const cikkaMarginAfterPoints = q(cikkaRetained - rewardRupees);

    // Redemption Flywheel (Option B: Mall Product)
    const c2 = mallCommPct / 100;
    const mallMaxProduct = c2 < 1 ? Math.floor((pointsEarned / (ptsPerRupee * (1 - c2))) * 100) / 100 : 0;
    const boost = c2 < 1 ? (((1 / (1 - c2)) - 1) * 100).toFixed(0) : "0";
    const mallCikkaGain = q(24.99 + 0.0175 * mallMaxProduct);

    return {
      totalGsv,
      netBasePrice,
      netSellerPayout,
      buyerTotalPaid,
      rewardRupees,
      pointsEarned,
      cikkaRetained,
      cikkaMarginAfterPoints,
      mallMaxProduct,
      boost,
      mallCikkaGain,
    };
  }, [gsvUnit, qty, commPct, rewardPct, shipBaseUnit, mallCommPct]);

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
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <Calculator size={18} color="#18181b" />
        <h2 style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>
          Cikka Mall Rewards & Unit Economics Engine (Live Simulation)
        </h2>
      </div>

      {/* Inputs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4b5563" }}>
          GSV / Unit (₹)
          <input
            type="number"
            value={gsvUnit}
            onChange={(e) => setGsvUnit(Number(e.target.value) || 0)}
            style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4b5563" }}>
          Quantity
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
            style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4b5563" }}>
          Commission (%)
          <input
            type="number"
            step="0.5"
            value={commPct}
            onChange={(e) => setCommPct(Number(e.target.value) || 0)}
            style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4b5563" }}>
          Reward Rate (%)
          <input
            type="number"
            step="0.5"
            value={rewardPct}
            onChange={(e) => setRewardPct(Number(e.target.value) || 0)}
            style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4b5563" }}>
          Shipping Base (₹)
          <input
            type="number"
            value={shipBaseUnit}
            onChange={(e) => setShipBaseUnit(Number(e.target.value) || 0)}
            style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#4b5563" }}>
          Mall Redeem Comm (%)
          <input
            type="number"
            value={mallCommPct}
            onChange={(e) => setMallCommPct(Number(e.target.value) || 0)}
            style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
          />
        </label>
      </div>

      {/* Outputs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 12,
        }}
      >
        <div style={{ backgroundColor: "#18181b", color: "#ffffff", borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ fontSize: 11, color: "#a1a1aa" }}>CI Points Earned (6 pts = ₹1)</div>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>
            {calc.pointsEarned.toLocaleString("en-IN")} pts
          </div>
          <div style={{ fontSize: 11, color: "#22c55e", marginTop: 2 }}>
            Worth {fmt(calc.rewardRupees)}
          </div>
        </div>

        <div style={{ backgroundColor: "#f9fafb", borderRadius: 12, padding: "14px 16px", border: "1px solid #e5e7eb" }}>
          <div style={{ fontSize: 11, color: "#6b7280" }}>Net Seller Payout</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#111827", marginTop: 4 }}>
            {fmt(calc.netSellerPayout)}
          </div>
          <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
            GSV {fmt(calc.totalGsv)} · Net Base {fmt(calc.netBasePrice)}
          </div>
        </div>

        <div style={{ backgroundColor: "#f9fafb", borderRadius: 12, padding: "14px 16px", border: "1px solid #e5e7eb" }}>
          <div style={{ fontSize: 11, color: "#6b7280" }}>Cikka Net Margin (After Pts)</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#111827", marginTop: 4 }}>
            {fmt(calc.cikkaMarginAfterPoints)}
          </div>
          <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
            Cash Retained {fmt(calc.cikkaRetained)}
          </div>
        </div>

        <div style={{ backgroundColor: "#f9fafb", borderRadius: 12, padding: "14px 16px", border: "1px solid #e5e7eb" }}>
          <div style={{ fontSize: 11, color: "#6b7280" }}>Mall Redemption Flywheel</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#111827", marginTop: 4 }}>
            {fmt(calc.mallMaxProduct)}
          </div>
          <div style={{ fontSize: 11, color: "#16a34a", marginTop: 2 }}>
            +{calc.boost}% boost · +{fmt(calc.mallCikkaGain)} gain
          </div>
        </div>
      </div>

      {/* Live Backend Reward Tester with Quick Examples */}
      <div
        style={{
          marginTop: 20,
          paddingTop: 18,
          borderTop: "1px solid #f3f4f6",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FlaskConical size={16} color="#18181b" />
            <span style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
              Live Reward Tester (Backend Engine)
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {[
              { label: "₹599 Normal", amount: 599, special: false },
              { label: "₹599 Special", amount: 599, special: true },
              { label: "₹1,011 Normal", amount: 1011, special: false },
              { label: "₹3,299 Special", amount: 3299, special: true },
              { label: "₹69,511 Normal", amount: 69511, special: false },
            ].map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => {
                  setTestAmount(ex.amount);
                  setTestSpecial(ex.special);
                }}
                style={{
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: "1px solid #e5e7eb",
                  backgroundColor:
                    testAmount === ex.amount && testSpecial === ex.special ? "#18181b" : "#f9fafb",
                  color:
                    testAmount === ex.amount && testSpecial === ex.special ? "#ffffff" : "#374151",
                  fontSize: 11,
                  fontWeight: 500,
                }}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <input
            type="number"
            min={0}
            value={testAmount}
            onChange={(e) => setTestAmount(Math.max(0, Number(e.target.value) || 0))}
            placeholder="Order Amount (₹)"
            style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13, width: 160 }}
          />
          <select
            value={testSpecial ? "special" : "normal"}
            onChange={(e) => setTestSpecial(e.target.value === "special")}
            style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 13 }}
          >
            <option value="normal">Normal Seller (1x)</option>
            <option value="special">Special Seller (2x)</option>
          </select>

          {simError ? (
            <span style={{ fontSize: 12, color: "#dc2626" }}>{simError}</span>
          ) : simResult ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 13, color: "#111827" }}>
              <span>
                <strong>Cashback:</strong>{" "}
                <span style={{ color: "#16a34a", fontWeight: 700 }}>₹{simResult.cashbackEarned}</span>
              </span>
              <span>
                <strong>CI Points:</strong>{" "}
                <span style={{ fontWeight: 700 }}>{simResult.ciPointsEarned.toLocaleString("en-IN")} pts</span>
              </span>
              <span>
                <strong>Multiplier:</strong> {simResult.cashbackMultiplier ?? (testSpecial ? 2 : 1)}x
              </span>
              <span>
                <strong>Effective Savings:</strong> ₹{simResult.effectiveSavings}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
