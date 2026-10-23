"use client";

import { Check, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { inputCls } from "./fields";

type Errors = Partial<Record<"current" | "next" | "confirm", string>>;

function strength(pw: string) {
  let score = 0;
  if (pw.length >= 10) score++;
  if (pw.length >= 14) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}
const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];

export function ChangePassword({ source, updatedAt, mode }: { source: "dashboard" | "env"; updatedAt?: string; mode: "filesystem" | "github" }) {
  const [values, setValues] = useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<{ kind: "idle" | "busy" | "ok" | "error"; message?: string }>({ kind: "idle" });
  const s = strength(values.next);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setState({ kind: "busy" });
    try {
      const res = await fetch("/api/admin/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const json = (await res.json()) as { ok: boolean; message?: string; error?: string; fieldErrors?: Errors };
      if (!res.ok || !json.ok) {
        setErrors(json.fieldErrors ?? {});
        setState({ kind: "error", message: json.error });
        return;
      }
      setValues({ current: "", next: "", confirm: "" });
      setState({ kind: "ok", message: json.message });
    } catch {
      setState({ kind: "error", message: "Network error" });
    }
  }

  const field = (key: keyof typeof values, label: string, autoComplete: string) => (
    <div>
      <label htmlFor={`pw-${key}`} className="mb-1.5 block text-[13px] font-medium text-ink">
        {label}
      </label>
      <input
        id={`pw-${key}`}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        value={values[key]}
        onChange={(e) => setValues({ ...values, [key]: e.target.value })}
        aria-invalid={errors[key] ? true : undefined}
        className={`${inputCls} ${errors[key] ? "border-[#b42357]/60" : ""}`}
      />
      {errors[key] ? <p className="mt-1.5 text-xs text-[#b42357]">{errors[key]}</p> : null}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="text-sm leading-relaxed text-muted-dark">
        {source === "dashboard"
          ? `Using the password set here${updatedAt ? ` (changed ${new Date(updatedAt).toLocaleDateString()})` : ""}.`
          : "Currently using ADMIN_PASSWORD from the environment."}{" "}
        A new password is stored as a salted scrypt hash in <code className="rounded bg-mist px-1">.admin/credentials.json</code>
        {mode === "github" ? " (committed to your repo — keep it private)" : ""} and takes priority over ADMIN_PASSWORD. Delete that file to fall back to
        ADMIN_PASSWORD if you ever get locked out.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        {field("current", "Current password", "current-password")}
        <div>
          {field("next", "New password", "new-password")}
          {values.next ? (
            <div className="mt-2" aria-live="polite">
              <div className="flex gap-1" aria-hidden>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full ${i < s ? (s >= 3 ? "bg-[#3aa86a]" : s === 2 ? "bg-[#d6a33a]" : "bg-[#d65a85]") : "bg-[#e9e9ec]"}`} />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-dark">{values.next.length < 10 ? labels[0] : labels[s]}</p>
            </div>
          ) : null}
        </div>
        {field("confirm", "Confirm new password", "new-password")}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={state.kind === "busy" || !values.current || !values.next || !values.confirm}
          className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white hover:bg-plum-900 disabled:opacity-40"
        >
          {state.kind === "busy" ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />} Update password
        </button>
        <button type="button" onClick={() => setShow((v) => !v)} className="inline-flex items-center gap-1.5 text-sm text-muted-dark hover:text-ink">
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {show ? "Hide" : "Show"} passwords
        </button>
        {state.message ? (
          <p role="status" className={`inline-flex items-center gap-1.5 text-sm ${state.kind === "ok" ? "text-[#2f8f5b]" : "text-[#b42357]"}`}>
            {state.kind === "ok" ? <Check className="size-4" /> : null}
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
