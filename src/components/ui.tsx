import React from "react";

export const inr = (v: number) =>
  "₹" + Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const inr0 = (v: number) => "₹" + Math.round(Number(v || 0)).toLocaleString("en-IN");

export const C = {
  border: "#eceef2",
  text: "#111827",
  muted: "#6b7280",
  faint: "#9ca3af",
  green: "#16a34a",
  red: "#dc2626",
  amber: "#d97706",
  blue: "#2563eb",
  purple: "#7c3aed",
  dark: "#18181b",
};

export const Card: React.FC<{ title?: React.ReactNode; right?: React.ReactNode; style?: React.CSSProperties; children: React.ReactNode }> = ({
  title, right, style, children,
}) => (
  <section style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 16, padding: 20, ...style }}>
    {(title || right) && (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 12 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700 }}>{title}</h3>
        {right}
      </div>
    )}
    {children}
  </section>
);

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "ghost"; size?: "sm" | "md" }
> = ({ variant = "secondary", size = "md", style, disabled, ...rest }) => {
  const palette = {
    primary: { background: C.dark, color: "#fff", border: C.dark },
    secondary: { background: "#fff", color: C.text, border: "#d1d5db" },
    danger: { background: "#fff", color: C.red, border: "#fecaca" },
    ghost: { background: "transparent", color: C.muted, border: "transparent" },
  }[variant];
  return (
    <button
      disabled={disabled}
      style={{
        padding: size === "sm" ? "5px 12px" : "8px 16px",
        fontSize: size === "sm" ? 12 : 13,
        fontWeight: 600,
        borderRadius: 10,
        border: `1px solid ${palette.border}`,
        background: palette.background,
        color: palette.color,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
        whiteSpace: "nowrap",
        ...style,
      }}
      {...rest}
    />
  );
};

export const Badge: React.FC<{ tone?: "green" | "red" | "amber" | "blue" | "gray" | "purple"; children: React.ReactNode }> = ({
  tone = "gray", children,
}) => {
  const t = {
    green: ["#dcfce7", "#166534"], red: ["#fee2e2", "#991b1b"], amber: ["#fef3c7", "#92400e"],
    blue: ["#dbeafe", "#1e40af"], gray: ["#f3f4f6", "#374151"], purple: ["#ede9fe", "#5b21b6"],
  }[tone];
  return (
    <span style={{ background: t[0], color: t[1], fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 999, letterSpacing: 0.2, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
};

/** Labelled numeric input. `null` allowed when `nullable` (empty box = no limit). */
export const NumberField: React.FC<{
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  nullable?: boolean;
  disabled?: boolean;
  hint?: string;
  locked?: boolean;
}> = ({ label, value, onChange, prefix, suffix, step = 1, min, max, nullable, disabled, hint, locked }) => (
  <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <span style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "flex", alignItems: "center", gap: 6 }}>
      {label} {locked && <span title="Locked by policy">🔒</span>}
    </span>
    <div style={{ display: "flex", alignItems: "center", border: "1px solid #d1d5db", borderRadius: 10, background: disabled || locked ? "#f9fafb" : "#fff", overflow: "hidden" }}>
      {prefix && <span style={{ padding: "0 8px", color: C.muted, fontSize: 13 }}>{prefix}</span>}
      <input
        type="number"
        value={value ?? ""}
        step={step}
        min={min}
        max={max}
        disabled={disabled || locked}
        placeholder={nullable ? "No limit" : undefined}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") return onChange(nullable ? null : 0);
          const n = Number(raw);
          if (!Number.isNaN(n)) onChange(n);
        }}
        style={{ flex: 1, minWidth: 0, border: "none", outline: "none", padding: "8px 10px", fontSize: 13, fontWeight: 600, background: "transparent", textAlign: "right" }}
      />
      {suffix && <span style={{ padding: "0 10px", color: C.muted, fontSize: 12, whiteSpace: "nowrap" }}>{suffix}</span>}
    </div>
    {hint && <span style={{ fontSize: 11, color: C.faint }}>{hint}</span>}
  </label>
);

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }> = ({
  checked, onChange, label, disabled,
}) => (
  <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: disabled ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 600 }}>
    <span
      onClick={() => !disabled && onChange(!checked)}
      style={{ width: 36, height: 20, borderRadius: 999, background: checked ? C.green : "#d1d5db", position: "relative", transition: "background .15s", opacity: disabled ? 0.5 : 1 }}
    >
      <span style={{ position: "absolute", top: 2, left: checked ? 18 : 2, width: 16, height: 16, borderRadius: 999, background: "#fff", transition: "left .15s", boxShadow: "0 1px 2px rgba(0,0,0,.2)" }} />
    </span>
    {label}
  </label>
);

export const Grid: React.FC<{ cols?: number; gap?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ cols = 2, gap = 14, children, style }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap, ...style }}>{children}</div>
);

export const Banner: React.FC<{ tone: "red" | "amber" | "blue" | "green"; children: React.ReactNode; action?: React.ReactNode }> = ({ tone, children, action }) => {
  const t = { red: ["#fef2f2", "#fecaca", "#991b1b"], amber: ["#fffbeb", "#fde68a", "#92400e"], blue: ["#eff6ff", "#bfdbfe", "#1e40af"], green: ["#f0fdf4", "#bbf7d0", "#166534"] }[tone];
  return (
    <div style={{ background: t[0], border: `1px solid ${t[1]}`, color: t[2], padding: "10px 14px", borderRadius: 12, fontSize: 13, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
      <div>{children}</div>
      {action}
    </div>
  );
};

export const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; width?: number; footer?: React.ReactNode }> = ({
  title, onClose, children, width = 640, footer,
}) => (
  <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 20 }}>
    <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 18, width, maxWidth: "100%", maxHeight: "90vh", display: "flex", flexDirection: "column", boxShadow: "0 24px 60px rgba(0,0,0,.25)" }}>
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ fontSize: 16, fontWeight: 700 }}>{title}</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>✕</Button>
      </div>
      <div style={{ padding: 20, overflowY: "auto" }}>{children}</div>
      {footer && <div style={{ padding: "14px 20px", borderTop: `1px solid ${C.border}`, display: "flex", justifyContent: "flex-end", gap: 10 }}>{footer}</div>}
    </div>
  </div>
);

export const Row: React.FC<{ label: React.ReactNode; value: React.ReactNode; strong?: boolean; tone?: string; mono?: boolean }> = ({ label, value, strong, tone, mono }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "4px 0", fontSize: 13, fontFamily: mono ? "Consolas, 'Courier New', monospace" : undefined }}>
    <span style={{ color: strong ? C.text : C.muted, fontWeight: strong ? 700 : 400 }}>{label}</span>
    <span style={{ color: tone || C.text, fontWeight: strong ? 700 : 600, textAlign: "right" }}>{value}</span>
  </div>
);

export const fmtDate = (s: string | null | undefined) =>
  s ? new Date(s).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
