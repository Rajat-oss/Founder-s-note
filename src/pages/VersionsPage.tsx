import React, { useEffect, useState } from "react";
import * as api from "../api/rewardsAdmin";
import { useWorkspace } from "../state/workspace";
import type { AuditEntry, ConfigVersion } from "../rewards/types";
import { DiffTable } from "../components/DraftBar";
import { Badge, Banner, Button, C, Card, Modal, fmtDate } from "../components/ui";

const tone = (s: string) => (s === "PUBLISHED" ? "green" : s === "DRAFT" ? "amber" : s === "SCHEDULED" ? "blue" : "gray") as any;

export const VersionsPage: React.FC<{ canPublish: boolean }> = ({ canPublish }) => {
  const ws = useWorkspace();
  const [versions, setVersions] = useState<ConfigVersion[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [open, setOpen] = useState<ConfigVersion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [v, a] = await Promise.all([api.listVersions(), api.listAudit(300)]);
      setVersions(v); setAudit(a); setError(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
  };
  useEffect(() => { load(); }, [ws.live?.version]);

  const rollback = async (v: ConfigVersion) => {
    const reason = prompt(`Roll back to v${v.version}? This publishes its config immediately as a new version.\n\nReason:`);
    if (!reason || reason.trim().length < 5) return;
    try { await api.rollbackVersion(v.id, reason.trim()); await ws.reload(); await load(); setOpen(null); }
    catch (e) { alert(e instanceof Error ? e.message : "Rollback failed"); }
  };

  const exportCsv = () => {
    const rows = [["time", "admin", "action", "version", "summary", "ip"], ...audit.map((a) => [a.createdAt, a.adminEmail || a.adminId, a.action, a.version ?? "", a.summary, a.ip ?? ""])];
    const csv = rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: `rewards-audit-${new Date().toISOString().slice(0, 10)}.csv` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {error && <Banner tone="red">{error}</Banner>}
      <Card title="Config versions">
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ textAlign: "left", color: C.muted, fontSize: 12 }}>
            <th style={{ padding: 6 }}>Version</th><th>Status</th><th>Change note</th><th>Author</th><th>Published / scheduled</th><th />
          </tr></thead>
          <tbody>
            {versions.map((v) => (
              <tr key={v.id} style={{ borderTop: `1px solid ${C.border}` }}>
                <td style={{ padding: 8, fontWeight: 700 }}>v{v.version}</td>
                <td><Badge tone={tone(v.status)}>{v.status}</Badge></td>
                <td style={{ maxWidth: 320 }}>{v.changeNote || <span style={{ color: C.faint }}>—</span>}</td>
                <td style={{ color: C.muted }}>{v.createdByEmail || v.createdById}</td>
                <td style={{ color: C.muted }}>{v.status === "SCHEDULED" ? `⏱ ${fmtDate(v.effectiveFrom)}` : fmtDate(v.publishedAt)}</td>
                <td style={{ textAlign: "right" }}>
                  <Button size="sm" variant="ghost" onClick={async () => setOpen(await api.getVersion(v.id))}>View diff</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="Audit log" right={<Button size="sm" onClick={exportCsv}>Export CSV</Button>}>
        <div style={{ maxHeight: 480, overflowY: "auto" }}>
          {audit.map((a) => (
            <div key={a.id} style={{ display: "grid", gridTemplateColumns: "150px 120px 1fr", gap: 12, padding: "8px 0", borderTop: `1px solid ${C.border}`, fontSize: 13 }}>
              <span style={{ color: C.muted }}>{fmtDate(a.createdAt)}</span>
              <Badge tone={a.action === "KILL_SWITCH" || a.action === "ROLLBACK" ? "red" : a.action === "PUBLISH" ? "green" : "gray"}>{a.action}</Badge>
              <span>{a.summary} <span style={{ color: C.faint }}>— {a.adminEmail || a.adminId}</span></span>
            </div>
          ))}
          {audit.length === 0 && <p style={{ color: C.muted, fontSize: 13 }}>No activity yet.</p>}
        </div>
      </Card>

      {open && (
        <Modal title={`v${open.version} — differences from live`} onClose={() => setOpen(null)} width={760}
          footer={canPublish && open.status !== "PUBLISHED" && open.status !== "DRAFT"
            ? <Button variant="danger" onClick={() => rollback(open)}>Roll back to this version</Button>
            : undefined}>
          <p style={{ fontSize: 13, color: C.muted, marginBottom: 10 }}>{open.changeNote}</p>
          <DiffTable diff={open.diffFromLive || []} />
        </Modal>
      )}
    </div>
  );
};
