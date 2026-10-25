"use client";

import { ArrowRight, Loader2, Lock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { ARLogo } from "@/components/ui/ARMark";

function Form({ configured }: { configured: boolean }) {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && json.ok) {
        const next = params.get("next");
        // Full page load so the new session cookie is sent and no cached login redirect is reused.
        window.location.replace(next && next.startsWith("/dashboard") ? next : "/dashboard");
        return;
      }
      setError(json.error || "Login failed");
    } catch {
      setError("Network error");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="relative w-full max-w-sm rounded-[28px] border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl">
      <ARLogo className="size-11" />
      <h1 className="mt-6 text-2xl font-semibold tracking-[-0.03em]">Portfolio dashboard</h1>
      <p className="mt-1.5 text-sm text-white/55">Sign in to edit projects, experience, skills and more.</p>
      {!configured ? (
        <p className="mt-6 rounded-xl border border-[#d65a85]/30 bg-[#d65a85]/10 p-3 text-sm text-[#f3b3c8]">
          Set <code>ADMIN_PASSWORD</code> in <code>.env.local</code> (or your host&apos;s environment) and restart the server.
        </p>
      ) : null}
      <label htmlFor="pw" className="mt-6 mb-1.5 block text-sm font-medium text-white/80">
        Password
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/40" />
        <input
          id="pw"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-3 pr-4 pl-10 text-white outline-none focus:border-lavender-300 focus:shadow-[0_0_0_4px_rgba(161,161,170,0.2)]"
        />
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-[#f3b3c8]">
          {error}
        </p>
      ) : params.get("expired") ? (
        <p role="status" className="mt-2 text-sm text-white/60">
          Your session expired — please sign in again.
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy || !password || !configured}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 font-medium text-ink transition-colors hover:bg-offwhite disabled:opacity-50"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : null} Sign in {busy ? null : <ArrowRight className="size-4" />}
      </button>
    </form>
  );
}

export function LoginForm({ configured }: { configured: boolean }) {
  return (
    <div className="on-dark relative grid min-h-dvh place-items-center overflow-hidden bg-ink px-4 text-white">
      <div aria-hidden className="absolute inset-0 bg-gradient-hero" />
      <div aria-hidden className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_50%_50%,black_10%,transparent_70%)]" />
      <Suspense>
        <Form configured={configured} />
      </Suspense>
    </div>
  );
}
