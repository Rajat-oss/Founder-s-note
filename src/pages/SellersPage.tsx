import React, { useEffect, useState } from "react";
import * as api from "../api/rewardsAdmin";
import { useWorkspace } from "../state/workspace";
import { Badge, Banner, C, Card, Toggle } from "../components/ui";

export const SellersPage: React.FC<{ canPublish: boolean }> = ({ canPublish }) => {
  const ws = useWorkspace();
  const [search, setSearch] = useState("");
  const [sellers, setSellers] = useState<api.SellerRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      api.listSellers(search).then(setSellers).then(() => setError(null)).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  const toggle = async (s: api.SellerRow, v: boolean) => {
    if (!confirm(`${v ? "Make" : "Remove"} "${s.businessName || s.email}" ${v ? "a" : "as a"} special seller? This changes rewards on their products immediately.`)) return;
    try {
      await api.setSpecialSeller(s.id, v);
      setSellers((list) => list.map((x) => (x.id === s.id ? { ...x, isSpecialSeller: v } : x)));
    } catch (e) { alert(e instanceof Error ? e.message : "Update failed"); }
  };

  const m = ws.live?.config.mall;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {m && (
        <Banner tone="blue">
          Special sellers pay <strong>{m.specialCommissionPercentOfNetBase}%</strong> commission (normal {m.defaultCommissionPercentOfNetBase}%), and their buyers get{" "}
          <strong>{m.rewardRatePercent.special}%</strong> back in CI Points (normal {m.rewardRatePercent.normal}%) plus <strong>{m.specialSellerCashbackMultiplier}×</strong> slab cashback.
        </Banner>
      )}
      {error && <Banner tone="red">{error}</Banner>}
      <Card title="Sellers" right={
        <input placeholder="Search name or email…" value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ border: "1px solid #d1d5db", borderRadius: 10, padding: "7px 12px", fontSize: 13, width: 260 }} />
      }>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ textAlign: "left", color: C.muted, fontSize: 12 }}><th style={{ padding: 6 }}>Seller</th><th>Email</th><th>Type</th><th style={{ textAlign: "right" }}>Special</th></tr></thead>
          <tbody>
            {sellers.map((s) => (
              <tr key={s.id} style={{ borderTop: `1px solid ${C.border}` }}>
                <td style={{ padding: 8, fontWeight: 600 }}>{s.businessName || "—"}</td>
                <td style={{ color: C.muted }}>{s.email || "—"}</td>
                <td>{s.isSpecialSeller ? <Badge tone="purple">SPECIAL</Badge> : <Badge>NORMAL</Badge>}</td>
                <td style={{ textAlign: "right" }}><Toggle checked={s.isSpecialSeller} disabled={!canPublish} onChange={(v) => toggle(s, v)} /></td>
              </tr>
            ))}
            {sellers.length === 0 && <tr><td colSpan={4} style={{ padding: 12, color: C.muted }}>No sellers found.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
};
