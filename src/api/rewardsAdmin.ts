import { RewardsAnalytics } from "../types/rewards";
import type {
  AdminUser,
  AuditEntry,
  ConfigVersion,
  GuardrailReport,
  RewardConfig,
  SimulationReport,
} from "../rewards/types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";
const TOKEN_KEY = "founder-note.adminToken";
const USER_KEY = "founder-note.adminUser";

/** Error carrying the backend's validation details (e.g. slab errors, guardrail failures). */
export class ApiError extends Error {
  constructor(message: string, public status: number, public details: string[] = []) {
    super(message);
  }
}

// Session-scoped: closing the tab logs the admin out.
export const session = {
  token: () => sessionStorage.getItem(TOKEN_KEY),
  user: (): AdminUser | null => {
    try { return JSON.parse(sessionStorage.getItem(USER_KEY) || "null"); } catch { return null; }
  },
  set(token: string, user: AdminUser) {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  },
};

let onUnauthorized: () => void = () => {};
export function setUnauthorizedHandler(fn: () => void) { onUnauthorized = fn; }

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = session.token();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers || {}),
    },
  });
  if (res.status === 401) {
    session.clear();
    onUnauthorized();
    throw new ApiError("Session expired — please sign in again", 401);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    throw new ApiError(data?.error || `Request failed (HTTP ${res.status})`, res.status, data?.details || []);
  }
  return data as T;
}

const post = (body: unknown) => ({ method: "POST", body: JSON.stringify(body ?? {}) });

// ─── Auth ─────────────────────────────────────────────────────────────────────
export async function login(email: string, password: string): Promise<AdminUser> {
  const res = await fetch(`${API_BASE}/admin/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) throw new ApiError(data?.error || "Invalid admin credentials", res.status);
  session.set(data.token, data.user);
  return data.user;
}

// ─── Config lifecycle ─────────────────────────────────────────────────────────
export const getLiveConfig = () =>
  api<{ version: number; checksum: string; publishedAt: string | null; config: RewardConfig; guardrails: GuardrailReport }>("/admin/rewards/config/live");

export const listVersions = () => api<{ versions: ConfigVersion[] }>("/admin/rewards/config/versions").then((r) => r.versions);
export const getVersion = (id: string) => api<{ version: ConfigVersion }>(`/admin/rewards/config/versions/${id}`).then((r) => r.version);

export const createDraft = (fromVersionId?: string) =>
  api<{ draft: ConfigVersion }>("/admin/rewards/config/drafts", post({ fromVersionId })).then((r) => r.draft);

export const saveDraft = (id: string, config: RewardConfig, changeNote?: string) =>
  api<{ draft: ConfigVersion }>(`/admin/rewards/config/drafts/${id}`, { method: "PUT", body: JSON.stringify({ config, changeNote }) }).then((r) => r.draft);

export const discardDraft = (id: string) => api(`/admin/rewards/config/drafts/${id}`, { method: "DELETE" });

export const publishVersion = (id: string, opts: { changeNote: string; effectiveFrom?: string; overrideReason?: string }) =>
  api<{ version: ConfigVersion }>(`/admin/rewards/config/versions/${id}/publish`, post(opts)).then((r) => r.version);

export const rollbackVersion = (id: string, reason: string) =>
  api<{ version: ConfigVersion }>(`/admin/rewards/config/versions/${id}/rollback`, post({ reason })).then((r) => r.version);

export const setKillSwitch = (channel: "mall" | "pay", on: boolean, reason: string) =>
  api("/admin/rewards/config/kill-switch", post({ channel, on, reason }));

export const simulateConfig = (config: RewardConfig, days = 30) =>
  api<{ report: SimulationReport }>("/admin/rewards/config/simulate", post({ config, days })).then((r) => r.report);

export const listAudit = (limit = 200) => api<{ entries: AuditEntry[] }>(`/admin/rewards/audit?limit=${limit}`).then((r) => r.entries);

// ─── Sellers ──────────────────────────────────────────────────────────────────
export interface SellerRow { id: string; businessName: string; email: string | null; isSpecialSeller: boolean }
export const listSellers = (search = "") =>
  api<{ sellers: SellerRow[] }>(`/admin/rewards/sellers?search=${encodeURIComponent(search)}`).then((r) => r.sellers);
export const setSpecialSeller = (id: string, isSpecialSeller: boolean) =>
  api(`/admin/rewards/sellers/${id}/special`, { method: "PUT", body: JSON.stringify({ isSpecialSeller }) });

// ─── Analytics (aggregate totals only — no user data) ───────────────────────────────────────────────────────
export const fetchRewardsAnalytics = (range: "day" | "week" | "month" | "year") =>
  api<{ analytics: RewardsAnalytics }>(`/admin/rewards/analytics?range=${range}`).then((r) => r.analytics);

