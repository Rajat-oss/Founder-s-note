import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../api/rewardsAdmin";
import type { ConfigVersion, GuardrailReport, RewardConfig } from "../rewards/types";

interface Workspace {
  loading: boolean;
  error: string | null;
  live: { version: number; publishedAt: string | null; config: RewardConfig; guardrails: GuardrailReport } | null;
  /** Open draft row on the server (null = viewing live config read-only). */
  draft: ConfigVersion | null;
  /** Config shown in the editors: draft edits, or live when not editing. */
  working: RewardConfig | null;
  dirty: boolean;
  editing: boolean;
  saving: boolean;
  validationErrors: string[];
  update: (fn: (c: RewardConfig) => void) => void;
  startEditing: () => Promise<void>;
  save: (changeNote?: string) => Promise<boolean>;
  discard: () => Promise<void>;
  reload: () => Promise<void>;
}

const Ctx = createContext<Workspace | null>(null);

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState<Workspace["live"]>(null);
  const [draft, setDraft] = useState<ConfigVersion | null>(null);
  const [working, setWorking] = useState<RewardConfig | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [l, versions] = await Promise.all([api.getLiveConfig(), api.listVersions()]);
      setLive(l);
      const open = versions.find((v) => v.status === "DRAFT");
      if (open) {
        const full = await api.getVersion(open.id);
        setDraft(full);
        setWorking(clone(full.config!));
      } else {
        setDraft(null);
        setWorking(clone(l.config));
      }
      setDirty(false);
      setValidationErrors([]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reward config");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const startEditing = useCallback(async () => {
    const d = await api.createDraft();
    const full = await api.getVersion(d.id);
    setDraft(full);
    setWorking(clone(full.config!));
    setDirty(false);
  }, []);

  const update = useCallback((fn: (c: RewardConfig) => void) => {
    setWorking((prev) => {
      if (!prev) return prev;
      const next = clone(prev);
      fn(next);
      return next;
    });
    setDirty(true);
  }, []);

  const save = useCallback(async (changeNote?: string) => {
    if (!draft || !working) return false;
    setSaving(true);
    try {
      const saved = await api.saveDraft(draft.id, working, changeNote);
      setDraft({ ...draft, ...saved, config: working });
      setDirty(false);
      setValidationErrors([]);
      return true;
    } catch (e) {
      setValidationErrors(e instanceof api.ApiError && e.details.length ? e.details : [e instanceof Error ? e.message : "Save failed"]);
      return false;
    } finally {
      setSaving(false);
    }
  }, [draft, working]);

  const discard = useCallback(async () => {
    if (draft) await api.discardDraft(draft.id);
    await reload();
  }, [draft, reload]);

  const value = useMemo<Workspace>(() => ({
    loading, error, live, draft, working, dirty, editing: Boolean(draft), saving, validationErrors,
    update, startEditing, save, discard, reload,
  }), [loading, error, live, draft, working, dirty, saving, validationErrors, update, startEditing, save, discard, reload]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export function useWorkspace(): Workspace {
  const w = useContext(Ctx);
  if (!w) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return w;
}
