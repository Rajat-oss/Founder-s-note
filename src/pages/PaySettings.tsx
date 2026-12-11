import React, { useState } from "react";
import { useWorkspace } from "../state/workspace";
import type { PayCategory } from "../rewards/calc";
import { RewardTester } from "../components/RewardTester";
import { SlabEditor } from "../components/SlabEditor";
import { Badge, Banner, Button, C, Card, Grid, NumberField, Row, Toggle, inr } from "../components/ui";

export const PaySettings: React.FC = () => {
  const ws = useWorkspace();
  const [tab, setTab] = useState<PayCategory>("credit_card");
  const cfg = ws.working;
  if (!cfg) return null;
  const ro = !ws.editing;
  const key = tab === "utility" ? "utility" : "creditCard";
  const ch = cfg.pay[key];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {cfg.global.killSwitch.pay && (
          <Banner tone="red">Cikka Pay rewards are <strong>stopped</strong> by the kill switch (Overview page).</Banner>
        )}

        <div style={{ display: "flex", gap: 8 }}>
          {([["credit_card", "Credit card bills"], ["utility", "Utility bills (BBPS)"]] as const).map(([id, label]) => (
            <Button key={id} variant={tab === id ? "primary" : "secondary"} onClick={() => setTab(id)}>{label}</Button>
          ))}
          <Button variant="ghost" size="sm" disabled={ro} title="Copy these slabs & rates to the other bill type"
            onClick={() => ws.update((c) => { const other = key === "utility" ? "creditCard" : "utility"; c.pay[other] = JSON.parse(JSON.stringify(c.pay[key])); })}>
            Copy to {tab === "utility" ? "credit card" : "utility"}
          </Button>
        </div>

        <Card title={tab === "utility" ? "Utility bill rewards" : "Credit card bill rewards"}
          right={<Toggle checked={ch.enabled} disabled={ro} onChange={(v) => ws.update((c) => { c.pay[key].enabled = v; })} label={ch.enabled ? "Enabled" : "Disabled"} />}>
          <Grid cols={3}>
            <NumberField label="CI Points per ₹1 paid" step={0.01} value={ch.ciPointsPerRupeePaid} disabled={ro}
              onChange={(v) => ws.update((c) => { c.pay[key].ciPointsPerRupeePaid = v ?? 0; })}
              hint={`= 1 point per ₹${ch.ciPointsPerRupeePaid > 0 ? +(1 / ch.ciPointsPerRupeePaid).toFixed(2) : "∞"} · worth ${(ch.ciPointsPerRupeePaid / 6 * 100).toFixed(2)}% back`} />
            <NumberField label="Minimum bill for rewards" prefix="₹" value={ch.minAmount} disabled={ro}
              onChange={(v) => ws.update((c) => { c.pay[key].minAmount = v ?? 0; })} />
          </Grid>
        </Card>

        <Card title="Cashback slabs (by bill amount)">
          <SlabEditor slabs={ch.slabs} disabled={ro} onChange={(s) => ws.update((c) => { c.pay[key].slabs = s; })} />
        </Card>

        <Card title="Shared Cikka Pay settings">
          <Grid cols={3}>
            <NumberField label="PREMIUM tier from" prefix="₹" value={cfg.pay.tierThresholds.premium} disabled={ro}
              onChange={(v) => ws.update((c) => { c.pay.tierThresholds.premium = v ?? 0; })} />
            <NumberField label="VIP tier from" prefix="₹" value={cfg.pay.tierThresholds.vip} disabled={ro}
              onChange={(v) => ws.update((c) => { c.pay.tierThresholds.vip = v ?? 0; })} />
            <NumberField label="Per-user monthly cap" prefix="₹" nullable value={cfg.pay.perUserMonthlyCapRupees} disabled={ro}
              onChange={(v) => ws.update((c) => { c.pay.perUserMonthlyCapRupees = v; })} />
          </Grid>
        </Card>
      </div>

      <RewardTester channel="pay" category={tab} />
    </div>
  );
};
