import React, { useState } from "react";
import * as api from "../api/rewardsAdmin";
import { useWorkspace } from "../state/workspace";
import type { DiffEntry, SimulationReport } from "../rewards/types";
import { Badge, Banner, Button, C, Modal, NumberField, inr } from "./ui";

const fmtVal = (v: unknown) => (v === null ? "no limit" : typeof v === "object" ? JSON.stringify(v) : String(v));

export const DiffTable: React.FC<{ diff: DiffEntry[] }> = ({ diff }) =>
  diff.length === 0 ? (
    <p style={{ fontSize: 13, color: C.muted }}>No differences from the live config.</p>
  ) : (
    <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
      <thead>
        <tr style={{ textAlign: "left", color: C.muted }}>
          <th style={{ padding: "6px 4px" }}>Setting</th><th>Live</th><th>New</th>
        </tr>
      </thead>
      <tbody>
        {diff.map((d) => (
          <tr key={d.path} style={{ borderTop: `1px solid ${C.border}` }}>
            <td style={{ padding: "6px 4px", fontFamily: "Consolas, monospace" }}>{d.path}</td>
            <td style={{ color: C.red, maxWidth: 200, wordBreak: "break-word" }}>{fmtVal(d.from)}</td>
            <td style={{ color: C.green, maxWidth: 200, wordBreak: "break-word" }}>{fmtVal(d.to)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

/** Sticky bar shown on settings pages: edit / save / discard / review & publish. */
export const DraftBar: React.FC<{ canEdit: boolean; canPublish: boolean }> = ({ canEdit, canPublish }) => {
  const ws = useWorkspace();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!ws.live) return null;

  return (
    <>
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: ws.editing ? "#fffbeb" : "#fff", border: `1px solid ${ws.editing ? "#fde68a" : C.border}`, borderRadius: 14, padding: "10px 16px", marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
          {ws.editing ? (
            <>
              <Badge tone="amber">DRAFT v{ws.draft!.version}</Badge>
              <span>{ws.dirty ? "Unsaved changes" : "Draft saved — not live yet"}</span>
            </>
          ) : (
            <>
              <Badge tone="green">LIVE v{ws.live.version}</Badge>
              <span style={{ color: C.muted }}>Viewing the config the app is using right now. Start a draft to change it.</span>
            </>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {!ws.editing ? (
            <Button variant="primary" disabled={!canEdit || busy} onClick={async () => { setBusy(true); try { await ws.startEditing(); } finally { setBusy(false); } }}>
              Edit (create draft)
            </Button>
          ) : (
            <>
              <Button variant="danger" disabled={busy} onClick={async () => { if (confirm("Discard this draft? All its changes will be lost.")) { setBusy(true); try { await ws.discard(); } finally { setBusy(false); } } }}>
                Discard
              </Button>
              <Button disabled={!ws.dirty || ws.saving} onClick={() => ws.save()}>
                {ws.saving ? "Saving…" : "Save draft"}
              </Button>
              <Button variant="primary" disabled={ws.saving || !canPublish} title={canPublish ? "" : "Only SUPER_ADMIN can publish"}
                onClick={async () => { if (ws.dirty && !(await ws.save())) return; setReviewOpen(true); }}>
                Review & publish
              </Button>
            </>
          )}
        </div>
      </div>

      {ws.validationErrors.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Banner tone="red">
            <strong>Can't save — fix these first:</strong>
            <ul style={{ margin: "6px 0 0 18px" }}>{ws.validationErrors.map((e) => <li key={e}>{e}</li>)}</ul>
          </Banner>
        </div>
      )}

      {reviewOpen && <PublishModal onClose={() => setReviewOpen(false)} />}
    </>
  );
};

const PublishModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const ws = useWorkspace();
  const [days, setDays] = useState(30);
  const [report, setReport] = useState<SimulationReport | null>(null);
  const [simError, setSimError] = useState<string | null>(null);
  const [note, setNote] = useState(ws.draft?.changeNote || "");
  const [schedule, setSchedule] = useState("");
  const [override, setOverride] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const runSim = async () => {
    setSimError(null);
    try { setReport(await api.simulateConfig(ws.working!, days)); }
    catch (e) { setSimError(e instanceof Error ? e.message : "Simulation failed"); }
  };
  React.useEffect(() => { runSim(); /* eslint-disable-next-line */ }, []);

  const losing = report?.guardrails.losingScenarios ?? [];
  const negPayout = report?.guardrails.negativeSellerPayout ?? [];

  const publish = async () => {
    setBusy(true); setErrors([]);
    try {
      await api.publishVersion(ws.draft!.id, {
        changeNote: note,
        effectiveFrom: schedule ? new Date(schedule).toISOString() : undefined,
        overrideReason: override || undefined,
      });
      await ws.reload();
      onClose();
    } catch (e) {
      setErrors(e instanceof api.ApiError ? [e.message, ...e.details] : [String(e)]);
    } finally { setBusy(false); }
  };

  return (
    <Modal title={`Review & publish draft v${ws.draft?.version}`} onClose={onClose} width={820}
      footer={<>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" disabled={busy || note.trim().length < 5 || (losing.length > 0 && override.trim().length < 5)} onClick={publish}>
          {busy ? "Publishing…" : schedule ? "Schedule" : "Publish now"}
        </Button>
      </>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <section>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginBottom: 10 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, flex: 1 }}>Money impact on real past transactions</h4>
            <div style={{ width: 140 }}><NumberField label="Look-back" value={days} suffix="days" min={1} max={180} onChange={(v) => setDays(v || 30)} /></div>
            <Button size="sm" onClick={runSim}>Re-run</Button>
          </div>
          {simError && <Banner tone="red">{simError}</Banner>}
          {report && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {[
                ["Live config cost", report.current.totalCostRupees],
                ["This draft's cost", report.candidate.totalCostRupees],
                ["Difference", report.deltaCostRupees],
              ].map(([l, v], i) => (
                <div key={l as string} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 12 }}>
                  <div style={{ fontSize: 11, color: C.muted }}>{l}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: i === 2 ? ((v as number) > 0 ? C.red : C.green) : C.text }}>
                    {i === 2 && (v as number) > 0 ? "+" : ""}{inr(v as number)}
                  </div>
                </div>
              ))}
              <div style={{ gridColumn: "1 / -1", fontSize: 11, color: C.faint }}>
                Replayed {report.sample.orders} mall orders and {report.sample.billPayments} bill payments from the last {report.days} days. Cost = cashback + CI points ÷ 6.
              </div>
            </div>
          )}
        </section>

        {losing.length > 0 && (
          <Banner tone="red">
            <strong>Cikka loses money in {losing.length} scenario{losing.length > 1 ? "s" : ""}:</strong>{" "}
            {losing.map((s) => `${s.name} (${inr(s.marginAfterPoints)})`).join(", ")}. Publishing requires an override reason.
          </Banner>
        )}
        {negPayout.length > 0 && (
          <Banner tone="amber">
            Warning: seller payout is negative for {negPayout.map((s) => s.name).join(", ")} — fixed seller fees exceed the item value.
          </Banner>
        )}

        <section>
          <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>What changes</h4>
          {report && <DiffTable diff={report.diffFromLive} />}
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 12, fontWeight: 600 }}>
            Change note (required — shown in the audit log)
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="e.g. Diwali: raise mall reward rate to 10% for normal sellers"
              style={{ border: "1px solid #d1d5db", borderRadius: 10, padding: 10, fontSize: 13, fontFamily: "inherit", resize: "vertical" }} />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 12, fontWeight: 600 }}>
            Go live at (optional)
            <input type="datetime-local" value={schedule} onChange={(e) => setSchedule(e.target.value)}
              style={{ border: "1px solid #d1d5db", borderRadius: 10, padding: 9, fontSize: 13 }} />
            <span style={{ fontWeight: 400, color: C.faint }}>Leave empty to publish immediately.</span>
          </label>
          {losing.length > 0 && (
            <label style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 5, fontSize: 12, fontWeight: 600, color: C.red }}>
              Override reason (required because of negative margin)
              <input value={override} onChange={(e) => setOverride(e.target.value)} style={{ border: "1px solid #fecaca", borderRadius: 10, padding: 9, fontSize: 13 }} />
            </label>
          )}
        </section>

        {errors.length > 0 && (
          <Banner tone="red"><ul style={{ marginLeft: 16 }}>{errors.map((e) => <li key={e}>{e}</li>)}</ul></Banner>
        )}
      </div>
    </Modal>
  );
};
