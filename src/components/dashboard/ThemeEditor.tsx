"use client";

import { AlertCircle, Check, Loader2, RotateCcw, Save, Undo2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Theme } from "@/lib/theme";
import { Card } from "./fields";

type Field = { key: keyof Theme; label: string; hint: string };
type Issue = { path: string; message: string };
type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; message: string }
  | { kind: "error"; message: string; issues?: Issue[] };

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** Expand `#abc` → `#aabbcc` so the native colour input always gets 6 digits. */
function full(hex: string): string {
  if (!HEX.test(hex)) return "#000000";
  if (hex.length === 4) return "#" + hex.slice(1).split("").map((c) => c + c).join("");
  return hex.toLowerCase();
}

export function ThemeEditor({ initial, defaults, fields }: { initial: Theme; defaults: Theme; fields: Field[] }) {
  const [saved, setSaved] = useState<Theme>(initial);
  const [theme, setTheme] = useState<Theme>(initial);
  const [state, setState] = useState<SaveState>({ kind: "idle" });

  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(theme), [saved, theme]);
  const allValid = useMemo(() => fields.every((f) => HEX.test(theme[f.key])), [theme, fields]);
  const atDefaults = useMemo(() => JSON.stringify(theme) === JSON.stringify(defaults), [theme, defaults]);

  const set = (key: keyof Theme, value: string) => setTheme((t) => ({ ...t, [key]: value }));

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = useCallback(async () => {
    setState({ kind: "saving" });
    try {
      const res = await fetch("/api/admin/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(theme),
      });
      const json = (await res.json()) as { ok: boolean; data?: Theme; error?: string; message?: string; issues?: Issue[] };
      if (!res.ok || !json.ok) {
        setState({ kind: "error", message: json.error || "Save failed", issues: json.issues });
        return;
      }
      setSaved(json.data as Theme);
      setTheme(json.data as Theme);
      setState({ kind: "saved", message: json.message || "Theme saved." });
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : "Network error" });
    }
  }, [theme]);

  // Ctrl/Cmd + S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty && allValid) void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, allValid, save]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(300px,380px)]">
      <Card title="Colour palette" description="Each colour maps to a role across the site. Click a swatch or type a hex value.">
        <div className="space-y-1">
          {fields.map((f) => {
            const value = theme[f.key];
            const valid = HEX.test(value);
            return (
              <div key={f.key} className="flex items-start gap-4 border-b border-[rgba(20,20,23,0.07)] py-4 last:border-0">
                <label className="relative mt-0.5 size-11 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[rgba(20,20,23,0.14)] shadow-sm">
                  <span className="absolute inset-0" style={{ background: valid ? full(value) : "#ffffff" }} />
                  <input
                    type="color"
                    aria-label={`${f.label} colour`}
                    value={full(value)}
                    onChange={(e) => set(f.key, e.target.value)}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{f.label}</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={value}
                        spellCheck={false}
                        onChange={(e) => set(f.key, e.target.value.trim())}
                        aria-label={`${f.label} hex value`}
                        className={`w-28 rounded-lg border bg-white px-2.5 py-1.5 font-mono text-xs text-ink outline-none transition-colors ${
                          valid ? "border-[rgba(20,20,23,0.14)] focus:border-purple-500" : "border-[#b42357] focus:border-[#b42357]"
                        }`}
                      />
                      {saved[f.key] !== value ? (
                        <button
                          type="button"
                          onClick={() => set(f.key, saved[f.key])}
                          title="Revert this colour"
                          className="grid size-7 place-items-center rounded-lg text-muted-dark transition-colors hover:bg-offwhite hover:text-ink"
                        >
                          <Undo2 className="size-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-dark">{f.hint}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={!dirty || !allValid || state.kind === "saving"}
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-plum-900 disabled:opacity-40"
          >
            {state.kind === "saving" ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save theme
          </button>
          <button
            type="button"
            onClick={() => {
              setTheme(saved);
              setState({ kind: "idle" });
            }}
            disabled={!dirty || state.kind === "saving"}
            className="inline-flex items-center gap-2 rounded-xl border border-[rgba(20,20,23,0.14)] px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-offwhite disabled:opacity-40"
          >
            <RotateCcw className="size-4" /> Discard
          </button>
          <button
            type="button"
            onClick={() => setTheme(defaults)}
            disabled={atDefaults || state.kind === "saving"}
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-dark transition-colors hover:text-ink disabled:opacity-40"
          >
            Reset to monochrome
          </button>

          <span className="ml-auto text-sm" role="status" aria-live="polite">
            {state.kind === "saving" ? (
              <span className="inline-flex items-center gap-2 text-muted-dark">
                <Loader2 className="size-4 animate-spin" /> Saving…
              </span>
            ) : !allValid ? (
              <span className="inline-flex items-center gap-2 text-[#b42357]">
                <AlertCircle className="size-4" /> Fix invalid hex values
              </span>
            ) : state.kind === "error" ? (
              <span className="text-[#b42357]">
                <span className="inline-flex items-center gap-2 font-medium">
                  <AlertCircle className="size-4" /> {state.message}
                </span>
                {state.issues?.length ? (
                  <span className="mt-1 block text-xs">{state.issues.map((i) => `${i.path || "form"}: ${i.message}`).join(" · ")}</span>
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
              <span className="text-muted-dark">Theme is up to date</span>
            )}
          </span>
        </div>
      </Card>

      <ThemePreview theme={theme} />
    </div>
  );
}

/** Self-contained live preview — uses the chosen colours directly so it updates as you edit. */
function ThemePreview({ theme }: { theme: Theme }) {
  const c = (k: keyof Theme) => (HEX.test(theme[k]) ? full(theme[k]) : "#000000");
  const primary = c("primary");
  const accent = c("accent");
  const text = c("text");
  const background = c("background");
  const surface = c("surface");
  const muted = c("muted");
  const dark = c("dark");

  return (
    <div className="lg:sticky lg:top-6 lg:self-start">
      <p className="mb-2 text-[13px] font-medium text-ink">Live preview</p>
      <div className="overflow-hidden rounded-2xl border border-[rgba(20,20,23,0.12)] shadow-[0_24px_60px_-40px_rgba(20,20,23,0.5)]">
        {/* Dark hero band */}
        <div className="px-5 py-6" style={{ background: dark }}>
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase" style={{ color: accent }}>
            Web Developer
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-white">Abdul Rafay</p>
          <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,0.65)" }}>
            I build modern, high-performance web applications.
          </p>
          <div className="mt-3 flex gap-2">
            <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold" style={{ color: dark }}>
              Contact Me
            </span>
            <span className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-white" style={{ border: "1px solid rgba(255,255,255,0.3)" }}>
              Portfolio
            </span>
          </div>
        </div>
        {/* Light body */}
        <div className="px-5 py-6" style={{ background }}>
          <p className="text-base font-semibold tracking-tight" style={{ color: text }}>
            Featured Projects
          </p>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: muted }}>
            A selection of recent work, from e-commerce to full-stack apps.
          </p>
          <div className="mt-3 rounded-xl border p-3" style={{ background: surface, borderColor: "rgba(20,20,23,0.1)" }}>
            <p className="text-sm font-medium" style={{ color: text }}>
              Project card
            </p>
            <p className="mt-0.5 text-[11px]" style={{ color: muted }}>
              Surface panel with muted caption text.
            </p>
            <span className="mt-2 inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold" style={{ background: accent, color: dark }}>
              Accent chip
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span
              className="rounded-full px-4 py-2 text-[11px] font-semibold text-white"
              style={{ backgroundImage: `linear-gradient(135deg, ${dark} 0%, ${primary} 100%)` }}
            >
              Primary button
            </span>
            <span className="text-[11px] font-medium underline" style={{ color: primary }}>
              Text link
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
