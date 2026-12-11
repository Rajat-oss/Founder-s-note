import React, { useState } from "react";
import { login } from "../api/rewardsAdmin";
import type { AdminUser } from "../rewards/types";
import { Banner, Button } from "../components/ui";

export const LoginPage: React.FC<{ onLogin: (u: AdminUser) => void }> = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try { onLogin(await login(email.trim(), password)); }
    catch (err) { setError(err instanceof Error ? err.message : "Sign-in failed"); }
    finally { setBusy(false); }
  };

  const input: React.CSSProperties = { border: "1px solid #d1d5db", borderRadius: 10, padding: "10px 12px", fontSize: 14 };
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f3f4f6" }}>
      <form onSubmit={submit} style={{ background: "#fff", borderRadius: 20, padding: 32, width: 380, border: "1px solid #eceef2", display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 10px 30px rgba(0,0,0,.06)" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Founder Note</h1>
          <p style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>Cikka Mall & Cikka Pay reward control. Admin sign-in required.</p>
        </div>
        <input style={input} type="email" placeholder="Admin email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input style={input} type="password" placeholder="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <Banner tone="red">{error}</Banner>}
        <Button variant="primary" type="submit" disabled={busy} style={{ padding: "11px 16px", fontSize: 14 }}>{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
    </div>
  );
};
