import React, { useMemo, useState } from "react";
import { useWorkspace } from "../state/workspace";
import { calcMallRewards, calcPayRewards, type PayCategory } from "../rewards/calc";
import { Badge, Banner, Button, C, Card, NumberField, inr } from "./ui";

type Props =
  | { channel: "mall"; special: boolean }
  | { channel: "pay"; category: PayCategory };

/**
 * Test-only box: type an amount and see the reward the current settings give.
 * Uses the draft while editing, otherwise the live config. Nothing is saved.
 */
export const RewardTester: React.FC<Props> = (props) => {
  const ws = useWorkspace();
  const [amount, setAmount] = useState<number | null>(props.channel === "mall" ? 1000 : 5000);
  const amt = amount ?? 0;
  const ppr = 6;

  const result = useMemo(() => {
    const run = (cfg: NonNullable<typeof ws.working>) => {
      if (props.channel === "mall") {
        const r = calcMallRewards(cfg, amt, props.special);
        return { cashback: r.cashbackEarned, points: r.ciPointsEarned, extra: `${r.rewardRatePercent}% of order as CI Points`, disabled: r.rewardsDisabled, tier: null as string | null };
      }
      const r = calcPayRewards(cfg, amt, props.category);
      return { cashback: r.cashbackEarned, points: r.ciPointsEarned, extra: `Tier ${r.tier}`, disabled: r.rewardsDisabled, tier: r.tier };
    };
    return {
      now: ws.working ? run(ws.working) : null,
      live: ws.editing && ws.live ? run(ws.live.config) : null,
    };
  }, [ws.working, ws.live, ws.editing, amt, props]);

  if (!result.now) return null;
  const value = (r: { cashback: number; points: number }) => r.cashback + r.points / ppr;
  const quick = props.channel === "mall" ? [99, 500, 1999, 4999, 10000] : [99, 500, 3500, 25000, 150000];
  const who = props.channel === "mall" ? (props.special ? "special seller order" : "normal seller order") : props.category === "utility" ? "utility bill" : "credit card bill";

  return (
    <Card title="Test rewards" right={<Badge tone="blue">Test only · not saved</Badge>}>
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 12 }}>
        Enter an amount to see what the user gets for a {who} with {ws.editing ? "your draft" : "the live"} settings.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(200px, 280px) 1fr", gap: 16, alignItems: "start" }}>
        <div>
          <NumberField label={props.channel === "mall" ? "Order amount" : "Bill amount"} prefix="₹" step={100} nullable value={amount} onChange={setAmount} />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {quick.map((q) => <Button key={q} size="sm" onClick={() => setAmount(q)}>₹{q.toLocaleString("en-IN")}</Button>)}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {[
            ["Cashback", inr(result.now.cashback), C.green],
            ["CI Points", `${result.now.points.toLocaleString("en-IN")} pts`, C.amber],
            ["Total value to user", inr(value(result.now)), C.text],
          ].map(([l, v, color]) => (
            <div key={l} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, color: C.muted }}>{l}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color }}>{v}</div>
            </div>
          ))}
          <div style={{ gridColumn: "1 / -1", fontSize: 12, color: C.muted, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <span>{result.now.extra}</span>
            <span>Points worth {inr(result.now.points / ppr)} (6 pts = ₹1)</span>
            {amt > 0 && <span>Effective reward: {((value(result.now) / amt) * 100).toFixed(2)}%</span>}
            {result.live && (
              <span style={{ fontWeight: 700, color: value(result.now) > value(result.live) ? C.red : value(result.now) < value(result.live) ? C.green : C.muted }}>
                vs live: {value(result.now) >= value(result.live) ? "+" : ""}{inr(value(result.now) - value(result.live))}
              </span>
            )}
          </div>
          {result.now.disabled && <div style={{ gridColumn: "1 / -1" }}><Banner tone="amber">Rewards are switched off for this, so the user gets nothing.</Banner></div>}
        </div>
      </div>
    </Card>
  );
};
