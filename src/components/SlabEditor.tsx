import React from "react";
import type { CashbackSlab } from "../rewards/types";
import { Badge, Button, C } from "./ui";

/** Client-side mirror of the backend slab rules, for instant feedback while typing. */
export function slabProblems(slabs: CashbackSlab[]): Record<number, string> {
  const out: Record<number, string> = {};
  slabs.forEach((s, i) => {
    const p: string[] = [];
    if (s.max !== null && s.max < s.min) p.push("max below min");
    if (!(s.cashbackMin <= s.cashbackDefault && s.cashbackDefault <= s.cashbackMax)) p.push("credited amount outside range");
    if (i < slabs.length - 1 && s.max === null) p.push("only last slab can be open-ended");
    if (i === slabs.length - 1 && s.max !== null) p.push("last slab must be open-ended");
    const prev = slabs[i - 1];
    if (prev && prev.max !== null) {
      if (s.min <= prev.max) p.push("overlaps previous slab");
      else if (s.min - prev.max > 1) p.push(`gap after ₹${prev.max}`);
    }
    if (p.length) out[i] = p.join(" · ");
  });
  return out;
}

const cell: React.CSSProperties = { padding: "6px 4px" };
const inp = (disabled: boolean): React.CSSProperties => ({
  width: "100%", border: "1px solid #d1d5db", borderRadius: 8, padding: "6px 8px", fontSize: 13, fontWeight: 600,
  textAlign: "right", background: disabled ? "#f9fafb" : "#fff",
});

export const SlabEditor: React.FC<{
  slabs: CashbackSlab[];
  onChange: (slabs: CashbackSlab[]) => void;
  disabled: boolean;
  multiplierNote?: string;
}> = ({ slabs, onChange, disabled, multiplierNote }) => {
  const problems = slabProblems(slabs);

  const set = (i: number, key: keyof CashbackSlab, raw: string) => {
    const next = slabs.map((s) => ({ ...s }));
    if (key === "label") (next[i] as any).label = raw;
    else if (key === "max" && raw === "") next[i].max = null;
    else (next[i] as any)[key] = Number(raw);
    onChange(next);
  };

  /** Split slab i in half (keeps the table contiguous). */
  const split = (i: number) => {
    const s = slabs[i];
    const upper = s.max ?? s.min * 2 + 1000;
    const mid = Math.round((s.min + upper) / 2);
    const a: CashbackSlab = { ...s, max: mid, label: undefined };
    const b: CashbackSlab = { ...s, min: mid + 0.01, label: undefined };
    onChange([...slabs.slice(0, i), a, b, ...slabs.slice(i + 1)]);
  };

  /** Merge slab i into the one before it. */
  const merge = (i: number) => {
    const prev = slabs[i - 1];
    const cur = slabs[i];
    const m: CashbackSlab = { ...prev, max: cur.max, label: undefined };
    onChange([...slabs.slice(0, i - 1), m, ...slabs.slice(i + 1)]);
  };

  return (
    <div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ color: C.muted, textAlign: "right" }}>
            <th style={{ ...cell, textAlign: "left" }}>#</th>
            <th style={cell}>From ₹</th>
            <th style={cell}>To ₹</th>
            <th style={cell}>Cashback min ₹</th>
            <th style={cell}>Cashback max ₹</th>
            <th style={cell}>Credited ₹</th>
            <th style={cell} />
          </tr>
        </thead>
        <tbody>
          {slabs.map((s, i) => (
            <React.Fragment key={i}>
              <tr style={{ borderTop: `1px solid ${C.border}`, background: problems[i] ? "#fef2f2" : undefined }}>
                <td style={{ ...cell, color: C.muted }}>{i + 1}</td>
                <td style={cell}><input type="number" step="0.01" disabled={disabled} value={s.min} onChange={(e) => set(i, "min", e.target.value)} style={inp(disabled)} /></td>
                <td style={cell}><input type="number" step="0.01" disabled={disabled} value={s.max ?? ""} placeholder="∞" onChange={(e) => set(i, "max", e.target.value)} style={inp(disabled)} /></td>
                <td style={cell}><input type="number" step="0.5" disabled={disabled} value={s.cashbackMin} onChange={(e) => set(i, "cashbackMin", e.target.value)} style={inp(disabled)} /></td>
                <td style={cell}><input type="number" step="0.5" disabled={disabled} value={s.cashbackMax} onChange={(e) => set(i, "cashbackMax", e.target.value)} style={inp(disabled)} /></td>
                <td style={cell}><input type="number" step="0.5" disabled={disabled} value={s.cashbackDefault} onChange={(e) => set(i, "cashbackDefault", e.target.value)} style={{ ...inp(disabled), borderColor: "#86efac" }} /></td>
                <td style={{ ...cell, whiteSpace: "nowrap", textAlign: "right" }}>
                  <Button size="sm" variant="ghost" disabled={disabled} onClick={() => split(i)} title="Split into two slabs">Split</Button>
                  <Button size="sm" variant="ghost" disabled={disabled || i === 0} onClick={() => merge(i)} title="Merge into previous slab">Merge ↑</Button>
                </td>
              </tr>
              {problems[i] && (
                <tr><td colSpan={7} style={{ padding: "0 4px 6px", color: C.red, fontSize: 11 }}>⚠ {problems[i]}</td></tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 10, fontSize: 11, color: C.faint }}>
        <Badge tone="green">Credited</Badge> is the exact cashback the user receives. Min/max are shown in the app as the range.
        {multiplierNote && <span>· {multiplierNote}</span>}
      </div>
    </div>
  );
};
