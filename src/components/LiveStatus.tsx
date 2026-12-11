import React from "react";
import * as api from "../api/rewardsAdmin";
import { useWorkspace } from "../state/workspace";
import { Badge, Button, C, Card, fmtDate, inr } from "./ui";

/** Live version, kill switches and margin guardrails for the Overview page. */
export const LiveStatus: React.FC<{ canPublish: boolean }> = ({ canPublish }) => {
  const ws = useWorkspace();
  if (!ws.live) return null;
  const ks = ws.live.config.global.killSwitch;
  const g = ws.live.guardrails;

  const flip = async (channel: "mall" | "pay", on: boolean) => {
    const reason = prompt(`${on ? "STOP" : "RESUME"} all ${channel === "mall" ? "Cikka Mall" : "Cikka Pay"} rewards immediately?\n\nReason (logged):`);
    if (!reason || reason.trim().length < 5) return;
    try { await api.setKillSwitch(channel, on, reason.trim()); await ws.reload(); }
    catch (e) { alert(e instanceof Error ? e.message : "Failed"); }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 1fr) minmax(0, 2fr)", gap: 16, marginBottom: 20 }}>
      <Card title="Live reward config">
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 28, fontWeight: 800 }}>v{ws.live.version}</span>
          <Badge tone="green">PUBLISHED</Badge>
        </div>
        <p style={{ fontSize: 12, color: C.muted, marginBottom: 14 }}>Since {fmtDate(ws.live.publishedAt)} · the app picks up changes within ~1 minute</p>
        {(["mall", "pay"] as const).map((ch) => (
          <div key={ch} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderTop: `1px solid ${C.border}` }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{ch === "mall" ? "Cikka Mall" : "Cikka Pay"} rewards</span>
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {ks[ch] ? <Badge tone="red">STOPPED</Badge> : <Badge tone="green">RUNNING</Badge>}
              <Button size="sm" variant={ks[ch] ? "secondary" : "danger"} disabled={!canPublish} onClick={() => flip(ch, !ks[ch])}>
                {ks[ch] ? "Resume" : "Kill switch"}
              </Button>
            </span>
          </div>
        ))}
      </Card>

      <Card title="Margin guardrails (live config)" right={
        g.losingScenarios.length ? <Badge tone="red">{g.losingScenarios.length} losing</Badge> : <Badge tone="green">All profitable</Badge>
      }>
        <div style={{ maxHeight: 260, overflowY: "auto" }}>
          <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
            <thead><tr style={{ color: C.muted, textAlign: "right" }}>
              <th style={{ textAlign: "left", padding: 4 }}>Scenario</th><th>Seller payout</th><th>Cikka retained</th><th>Rewards</th><th>Margin</th>
            </tr></thead>
            <tbody>
              {g.scenarios.map((s) => (
                <tr key={s.name} style={{ borderTop: `1px solid ${C.border}`, textAlign: "right" }}>
                  <td style={{ textAlign: "left", padding: 4 }}>{s.name}</td>
                  <td style={{ color: s.sellerPayout < 0 ? C.amber : undefined }}>{inr(s.sellerPayout)}</td>
                  <td>{inr(s.retained)}</td>
                  <td>{inr(s.rewardRupees + s.cashback)}</td>
                  <td style={{ fontWeight: 700, color: s.marginAfterPoints < 0 ? C.red : C.green }}>{inr(s.marginAfterPoints)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
