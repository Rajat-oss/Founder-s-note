import React, { useMemo, useState } from "react";
import { useWorkspace } from "../state/workspace";
import { calcMallEconomics, calcMallRewards } from "../rewards/calc";
import { SlabEditor } from "../components/SlabEditor";
import { RewardTester } from "../components/RewardTester";
import * as api from "../api/rewardsAdmin";
import { Badge, Banner, Button, C, Card, Grid, NumberField, Row, Toggle, inr } from "../components/ui";

const SCENARIOS = [
  { label: "₹500", gsv: 500, qty: 1 },
  { label: "₹4,000", gsv: 4000, qty: 1 },
  { label: "2 × ₹1,500", gsv: 1500, qty: 2 },
  { label: "₹6,000", gsv: 6000, qty: 1 },
  { label: "₹10,000", gsv: 10000, qty: 1 },
];

type SellerType = "normal" | "special";

/**
 * Buyer reward rate input + "Update in Cikka app" button.
 * The button saves the draft and publishes it immediately, so the backend credits the new
 * rate right away and the app shows it the next time it opens or returns to the foreground.
 */
const RewardRateField: React.FC<{ kind: SellerType }> = ({ kind }) => {
  const ws = useWorkspace();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "green" | "red"; text: string } | null>(null);
  const value = ws.working!.mall.rewardRatePercent[kind];
  const liveValue = ws.live?.config.mall.rewardRatePercent[kind];
  const changed = ws.editing && liveValue !== undefined && value !== liveValue;
  const who = kind === "special" ? "special" : "normal";

  const publish = async () => {
    if (!ws.draft) return;
    const ptsBefore = Math.floor(Math.round(1000 * (liveValue ?? 0)) / 100 * 6);
    const ptsAfter = Math.floor(Math.round(1000 * value) / 100 * 6);
    if (!confirm(
      `Update the ${who} seller buyer reward rate in the Cikka app?\n\n` +
      `${liveValue}% → ${value}% of order value\n` +
      `Example: ₹1,000 order → ${ptsBefore.toLocaleString("en-IN")} pts becomes ${ptsAfter.toLocaleString("en-IN")} pts\n\n` +
      `This goes live immediately for all users.`
    )) return;
    setBusy(true); setMsg(null);
    const note = `Cikka Mall ${who} seller buyer reward rate ${liveValue}% → ${value}%`;
    try {
      if (!(await ws.save(note))) throw new Error("Couldn't save the draft — see the error above.");
      const v = await api.publishVersion(ws.draft.id, { changeNote: note });
      await ws.reload();
      setMsg({ tone: "green", text: `Live in Cikka app as v${v.version}. Users see it next time the app opens.` });
    } catch (e) {
      const details = e instanceof api.ApiError && e.details.length ? ` (${e.details.join("; ")})` : "";
      setMsg({ tone: "red", text: (e instanceof Error ? e.message : "Publish failed") + details });
    } finally { setBusy(false); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <NumberField label="Buyer reward rate" suffix="% of GSV" step={0.5} value={value} disabled={!ws.editing}
        onChange={(v) => ws.update((c) => { c.mall.rewardRatePercent[kind] = v ?? 0; })}
        hint={ws.editing ? `Live in app: ${liveValue}%` : "Click Edit at the top to change"} />
      {changed && (
        <Button variant="primary" disabled={busy} onClick={publish}>
          {busy ? "Updating…" : "Update in Cikka app"}
        </Button>
      )}
      {msg && <Banner tone={msg.tone}>{msg.text}</Banner>}
    </div>
  );
};

/** Segmented Normal / Special switch at the top of the Mall page. */
const SellerTypeSwitch: React.FC<{ value: SellerType; onChange: (v: SellerType) => void }> = ({ value, onChange }) => (
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
    {([
      ["normal", "Normal seller", "Standard commission & rewards"],
      ["special", "Special seller", "Higher commission, boosted buyer rewards"],
    ] as const).map(([id, title, sub]) => {
      const active = value === id;
      return (
        <button key={id} onClick={() => onChange(id)}
          style={{ textAlign: "left", padding: "14px 16px", borderRadius: 14, border: `2px solid ${active ? (id === "special" ? C.purple : C.dark) : C.border}`, background: active ? (id === "special" ? "#f5f3ff" : "#fafafa") : "#fff" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: active && id === "special" ? C.purple : C.text }}>{title}</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{sub}</div>
        </button>
      );
    })}
  </div>
);

export const MallSettings: React.FC = () => {
  const ws = useWorkspace();
  const [sellerType, setSellerType] = useState<SellerType>("normal");
  const cfg = ws.working;
  if (!cfg) return null;
  const ro = !ws.editing;
  const m = cfg.mall;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(380px, 460px)", gap: 16, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {cfg.global.killSwitch.mall && (
          <Banner tone="red">Mall rewards are <strong>stopped</strong> by the kill switch (Overview page). No cashback or points are being credited.</Banner>
        )}

        <SellerTypeSwitch value={sellerType} onChange={setSellerType} />

        <Card
          title={sellerType === "special" ? "Special seller rules" : "Normal seller rules"}
          right={<Badge tone={sellerType === "special" ? "purple" : "gray"}>{sellerType === "special" ? "SPECIAL" : "NORMAL"}</Badge>}
        >
          {sellerType === "normal" ? (
            <Grid cols={3}>
              <NumberField label="Commission" suffix="% of net base" step={0.5} value={m.defaultCommissionPercentOfNetBase} locked
                onChange={(v) => ws.update((c) => { c.mall.defaultCommissionPercentOfNetBase = v ?? 0; })} hint="Charged to the seller" />
              <RewardRateField kind="normal" />
              <NumberField label="Cashback" suffix="× slab" value={1} locked onChange={() => {}} hint="Normal sellers get the slab amount as-is" />
            </Grid>
          ) : (
            <Grid cols={3}>
              <NumberField label="Commission" suffix="% of net base" step={0.5} value={m.specialCommissionPercentOfNetBase} locked
                onChange={(v) => ws.update((c) => { c.mall.specialCommissionPercentOfNetBase = v ?? 0; })} hint="Charged to the seller" />
              <RewardRateField kind="special" />
              <NumberField label="Cashback multiplier" suffix="× slab" step={0.5} value={m.specialSellerCashbackMultiplier} locked
                onChange={(v) => ws.update((c) => { c.mall.specialSellerCashbackMultiplier = v ?? 1; })} hint="Applied to the slab cashback below" />
            </Grid>
          )}
          <p style={{ fontSize: 12, color: C.muted, marginTop: 12 }}>
            Choose which sellers are special on the <strong>Special sellers</strong> page.
          </p>
        </Card>

        <div style={{ fontSize: 11, fontWeight: 700, color: C.faint, textTransform: "uppercase", letterSpacing: 0.6, marginTop: 4 }}>
          Applies to both normal and special sellers
        </div>

        <Card title="Buyer rewards" right={<Toggle checked={m.enabled} disabled onChange={(v) => ws.update((c) => { c.mall.enabled = v; })} label={m.enabled ? "Enabled" : "Disabled"} />}>
          <Grid cols={3}>
            <NumberField label="CI Points per ₹1" value={cfg.global.ciPointsPerRupee} locked onChange={() => {}} hint="Fixed company policy: 6 points = ₹1" />
            <NumberField label="Reward hold period" suffix="days" value={m.rewardHoldDays} locked
              onChange={(v) => ws.update((c) => { c.mall.rewardHoldDays = Math.round(v ?? 0); })} hint="Credited after delivery + return window" />
            <NumberField label="Per-user monthly cap" prefix="₹" nullable value={m.perUserMonthlyCapRupees} locked
              onChange={(v) => ws.update((c) => { c.mall.perUserMonthlyCapRupees = v; })} />
          </Grid>
        </Card>

        <Card title="Cashback slabs (by order value)" right={<Badge>🔒 Locked</Badge>}>
          <SlabEditor slabs={m.cashbackSlabs} disabled onChange={(s) => ws.update((c) => { c.mall.cashbackSlabs = s; })}
            multiplierNote={`special sellers get ${m.specialSellerCashbackMultiplier}× these amounts`} />
        </Card>

        <Card title="Fees" right={<Badge>🔒 Locked</Badge>}>
          <Grid cols={3}>
            <NumberField label="Seller platform fee" prefix="₹" suffix="/ item + GST" step={0.5} value={m.sellerPlatformFeePerItem} locked
              onChange={(v) => ws.update((c) => { c.mall.sellerPlatformFeePerItem = v ?? 0; })} />
            <NumberField label="Success charge" suffix="% of GSV + GST" step={0.1} value={m.successChargePercentOfGsv} locked
              onChange={(v) => ws.update((c) => { c.mall.successChargePercentOfGsv = v ?? 0; })} />
            <NumberField label="Default shipping" prefix="₹" suffix="/ item + GST" step={5} value={m.shippingPerItemDefault} locked
              onChange={(v) => ws.update((c) => { c.mall.shippingPerItemDefault = v ?? 0; })} />
            <NumberField label="Buyer platform fee" prefix="₹" suffix="+ GST" step={0.01} value={m.buyerPlatformFee} locked
              onChange={(v) => ws.update((c) => { c.mall.buyerPlatformFee = v ?? 0; })} />
          </Grid>
        </Card>

        <TaxCard />

        <Card title="Rewards-store redemption" right={<Badge>🔒 Locked</Badge>}>
          <Grid cols={3}>
            <NumberField label="Mall commission used for redemption value" suffix="%" value={m.redemptionMallCommissionPercent} locked
              onChange={(v) => ws.update((c) => { c.mall.redemptionMallCommissionPercent = v ?? 0; })} hint="Points cover (1 − c) × product value" />
          </Grid>
        </Card>

        <RewardTester channel="mall" special={sellerType === "special"} />
      </div>

      <PayoutCard special={sellerType === "special"} />
    </div>
  );
};

/** Statutory rates — behind an explicit unlock because they are legal, not business, settings. */
const TaxCard: React.FC = () => {
  const cfg = useWorkspace().working!;
  return (
    <Card title="Tax rates (statutory)" right={<Badge>🔒 Locked</Badge>}>
      <Grid cols={4}>
        <NumberField label="Product GST" suffix="%" value={cfg.global.productGstPercent} locked onChange={() => {}} />
        <NumberField label="Services GST" suffix="%" value={cfg.global.servicesGstPercent} locked onChange={() => {}} />
        <NumberField label="TDS (194-O)" suffix="% of gross" value={cfg.mall.tdsPercentOfGross} locked onChange={() => {}} />
        <NumberField label="TCS (GST s.52)" suffix="% net base" value={cfg.mall.tcsPercentOfNetBase} locked onChange={() => {}} />
      </Grid>
    </Card>
  );
};

/** Live port of the Founder Note HTML payout card, recalculated against the draft on every keystroke. */
const PayoutCard: React.FC<{ special: boolean }> = ({ special }) => {
  const ws = useWorkspace();
  const cfg = ws.working!;
  const [gsv, setGsv] = useState(4000);
  const [qty, setQty] = useState(1);
  const [commOverride, setCommOverride] = useState<number | null>(null);
  React.useEffect(() => setCommOverride(null), [special]);

  const e = useMemo(
    () => calcMallEconomics(cfg, { gsvPerUnit: gsv, quantity: qty, isSpecialSeller: special, commissionPercentOfNetBase: commOverride ?? undefined }),
    [cfg, gsv, qty, special, commOverride]
  );
  const r = useMemo(() => calcMallRewards(cfg, e.totalGsv, special), [cfg, e.totalGsv, special]);
  const margin = e.cikka.marginAfterPoints - r.cashbackEarned;
  const comm = commOverride ?? (special ? cfg.mall.specialCommissionPercentOfNetBase : cfg.mall.defaultCommissionPercentOfNetBase);
  const gstPct = cfg.global.servicesGstPercent;

  const Block: React.FC<{ dot: string; title: string; total: number; children: React.ReactNode }> = ({ dot, title, total, children }) => (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600 }}>
        <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 99, background: dot, marginRight: 8 }} />{title}</span>
        <span style={{ color: C.red }}>− {inr(total)}</span>
      </div>
      <div style={{ background: "#f8fafc", border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 10px", marginTop: 6 }}>{children}</div>
    </div>
  );

  return (
    <div style={{ position: "sticky", top: 72, display: "flex", flexDirection: "column", gap: 12 }}>
      <Card title={`Payout preview — ${special ? "special" : "normal"} seller`} right={<Badge tone={ws.editing ? "amber" : "green"}>{ws.editing ? "Draft values" : "Live values"}</Badge>}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          {SCENARIOS.map((s) => (
            <Button key={s.label} size="sm" onClick={() => { setGsv(s.gsv); setQty(s.qty); setCommOverride(null); }}>{s.label}</Button>
          ))}
        </div>
        <Grid cols={3} gap={8}>
          <NumberField label="Price (GSV)" prefix="₹" step={50} value={gsv} onChange={(v) => setGsv(v ?? 0)} />
          <NumberField label="Qty" value={qty} min={1} onChange={(v) => setQty(Math.max(1, Math.round(v ?? 1)))} />
          <NumberField label="Commission" suffix="%" value={comm} locked onChange={() => {}} />
        </Grid>

        <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 14, paddingTop: 12 }}>
          <Row label="Gross selling price (GST incl.)" value={inr(e.totalGsv)} strong />
          <Row label={`Net base (÷ ${1 + cfg.global.productGstPercent / 100})`} value={inr(e.netBase)} />
        </div>

        <div style={{ marginTop: 12 }}>
          <Block dot="#c084fc" title={`Commission (${comm}% + ${gstPct}% GST)`} total={e.commission.total}>
            <Row mono label="Commission" value={inr(e.commission.base)} /><Row mono label="GST" value={"+" + inr(e.commission.gst)} tone={C.blue} />
          </Block>
          <Block dot="#fbbf24" title={`Shipping (${inr(cfg.mall.shippingPerItemDefault)} × ${qty})`} total={e.shipping.total}>
            <Row mono label="Courier" value={inr(e.shipping.base)} /><Row mono label="GST" value={"+" + inr(e.shipping.gst)} tone={C.blue} />
          </Block>
          <Block dot="#38bdf8" title={`Success charge (${cfg.mall.successChargePercentOfGsv}% of GSV)`} total={e.success.total}>
            <Row mono label="Charge" value={inr(e.success.base)} /><Row mono label="GST" value={"+" + inr(e.success.gst)} tone={C.blue} />
          </Block>
          <Block dot="#2dd4bf" title={`Platform fee (${inr(cfg.mall.sellerPlatformFeePerItem)} × ${qty})`} total={e.platform.total}>
            <Row mono label="Fee" value={inr(e.platform.base)} /><Row mono label="GST" value={"+" + inr(e.platform.gst)} tone={C.blue} />
          </Block>
          <Block dot="#fb7185" title="Tax (TDS + TCS)" total={e.tax.total}>
            <Row mono label={`TDS ${cfg.mall.tdsPercentOfGross}% gross`} value={inr(e.tax.tds)} /><Row mono label={`TCS ${cfg.mall.tcsPercentOfNetBase}% net base`} value={inr(e.tax.tcs)} />
          </Block>
        </div>

        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 700 }}>Net payout to seller</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: e.netSellerPayout < 0 ? C.red : C.green }}>{inr(e.netSellerPayout)}</span>
        </div>
      </Card>

      <Card title="Buyer & Cikka">
        <Row label="Customer pays" value={inr(e.buyer.totalPaid)} strong />
        <Row label="CI Points to buyer" value={`${r.ciPointsEarned.toLocaleString("en-IN")} pts (${inr(r.rewardRupees)})`} tone={C.amber} />
        <Row label="Cashback to buyer" value={inr(r.cashbackEarned)} tone={C.amber} />
        <div style={{ borderTop: `1px solid ${C.border}`, margin: "8px 0" }} />
        <Row label="Cikka retained cash (day 1)" value={inr(e.cikka.retained)} />
        <Row label="Cikka margin after rewards" value={inr(margin)} strong tone={margin < 0 ? C.red : C.green} />
        {margin < 0 && <div style={{ marginTop: 8 }}><Banner tone="red">Cikka loses money on this order with these settings.</Banner></div>}
      </Card>
    </div>
  );
};
