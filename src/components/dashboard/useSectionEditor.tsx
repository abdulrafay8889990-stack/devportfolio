"use client";

import { AlertCircle, Check, Loader2, RotateCcw, Save } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { SectionName } from "@/lib/schema";

type Issue = { path: string; message: string };
type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved"; message: string } | { kind: "error"; message: string; issues?: Issue[] };

/** Local editing state for one data/*.json section, with dirty tracking and save/reset. */
export function useSectionEditor<T>(section: SectionName, initial: T) {
  const [saved, setSaved] = useState(initial);
  const [data, setData] = useState(initial);
  const [state, setState] = useState<SaveState>({ kind: "idle" });
  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(data), [saved, data]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = useCallback(async () => {
    setState({ kind: "saving" });
    try {
      const res = await fetch(`/api/admin/content/${section}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = (await res.json()) as { ok: boolean; data?: T; error?: string; message?: string; issues?: Issue[] };
      if (!res.ok || !json.ok) {
        setState({ kind: "error", message: json.error || "Save failed", issues: json.issues });
        return;
      }
      setSaved(json.data as T);
      setData(json.data as T);
      setState({ kind: "saved", message: json.message || "Saved." });
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : "Network error" });
    }
  }, [data, section]);

  // Ctrl/Cmd + S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty) void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, save]);

  const reset = () => {
    setData(saved);
    setState({ kind: "idle" });
  };

  return { data, setData, dirty, state, save, reset };
}

export function SaveBar({ dirty, state, onSave, onReset }: { dirty: boolean; state: SaveState; onSave: () => void; onReset: () => void }) {
  return (
    <div className="sticky bottom-4 z-20 mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(20,20,23,0.1)] bg-white/95 px-4 py-3 shadow-[0_20px_60px_-25px_rgba(20,20,23,0.55)] backdrop-blur">
        <div className="min-w-0 text-sm" role="status" aria-live="polite">
          {state.kind === "saving" ? (
            <span className="inline-flex items-center gap-2 text-muted-dark">
              <Loader2 className="size-4 animate-spin" /> Saving…
            </span>
          ) : state.kind === "error" ? (
            <span className="text-[#b42357]">
              <span className="inline-flex items-center gap-2 font-medium">
                <AlertCircle className="size-4" /> {state.message}
              </span>
              {state.issues?.length ? (
                <span className="mt-1 block text-xs">{state.issues.slice(0, 4).map((i) => `${i.path || "form"}: ${i.message}`).join(" · ")}</span>
              ) : null}
            </span>
          ) : dirty ? (
            <span className="inline-flex items-center gap-2 text-plum-700">
              <span className="size-2 rounded-full bg-purple-500" /> Unsaved changes
            </span>
          ) : state.kind === "saved" ? (
            <span className="inline-flex items-center gap-2 text-[#2f8f5b]">
              <Check className="size-4" /> {state.message}
            </span>
          ) : (
            <span className="text-muted-dark">All changes saved</span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={!dirty || state.kind === "saving"}
            className="inline-flex items-center gap-2 rounded-xl border border-[rgba(20,20,23,0.14)] px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-offwhite disabled:opacity-40"
          >
            <RotateCcw className="size-4" /> Discard
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={!dirty || state.kind === "saving"}
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-plum-900 disabled:opacity-40"
          >
            <Save className="size-4" /> Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
