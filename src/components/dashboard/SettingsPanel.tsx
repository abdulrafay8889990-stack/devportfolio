"use client";

import { Check, Loader2, Send, X } from "lucide-react";
import { useState } from "react";
import { Card } from "./fields";
import { ChangePassword } from "./ChangePassword";

type Props = {
  smtp: { configured: boolean; host: string; port: string; user: string; to: string };
  storage: { mode: "filesystem" | "github"; repo: string; branch: string };
  password: { source: "dashboard" | "env"; updatedAt?: string };
};

const envExample = `# .env.local  (Gmail example — use an App Password, not your login password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=you@gmail.com
SMTP_PASS=your-16-char-app-password
SMTP_FROM="Portfolio <you@gmail.com>"
CONTACT_TO=you@gmail.com`;

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[rgba(42,17,57,0.06)] py-2.5 text-sm last:border-0">
      <span className="text-muted-dark">{k}</span>
      <span className="truncate font-mono text-ink">{v || "—"}</span>
    </div>
  );
}

export function SettingsPanel({ smtp, storage, password }: Props) {
  const [test, setTest] = useState<{ kind: "idle" | "busy" | "ok" | "error"; message?: string }>({ kind: "idle" });

  async function sendTest() {
    setTest({ kind: "busy" });
    try {
      const res = await fetch("/api/admin/test-email", { method: "POST" });
      const json = (await res.json()) as { ok: boolean; message?: string; error?: string };
      setTest(json.ok ? { kind: "ok", message: json.message } : { kind: "error", message: json.error });
    } catch {
      setTest({ kind: "error", message: "Network error" });
    }
  }

  return (
    <div className="space-y-6">
      <Card
        title="Contact form email (SMTP)"
        description="Messages from /contact are sent through this SMTP server, with reply-to set to the visitor."
        actions={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${smtp.configured ? "bg-[#e5f6ec] text-[#2f8f5b]" : "bg-[#fbe9ef] text-[#b42357]"}`}
          >
            {smtp.configured ? <Check className="size-3.5" /> : <X className="size-3.5" />} {smtp.configured ? "Configured" : "Not configured"}
          </span>
        }
      >
        <Row k="SMTP_HOST" v={smtp.host} />
        <Row k="SMTP_PORT" v={smtp.port} />
        <Row k="SMTP_USER" v={smtp.user} />
        <Row k="CONTACT_TO" v={smtp.to || "(profile email)"} />
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={sendTest}
            disabled={!smtp.configured || test.kind === "busy"}
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white hover:bg-plum-900 disabled:opacity-40"
          >
            {test.kind === "busy" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Send test email
          </button>
          {test.message ? <p className={`text-sm ${test.kind === "ok" ? "text-[#2f8f5b]" : "text-[#b42357]"}`}>{test.message}</p> : null}
        </div>
        <pre className="mt-6 overflow-x-auto rounded-2xl bg-ink p-4 text-xs leading-relaxed text-white/80">{envExample}</pre>
      </Card>

      <Card title="Storage" description="Where dashboard saves are written.">
        <Row k="Mode" v={storage.mode} />
        {storage.mode === "github" ? (
          <>
            <Row k="GITHUB_REPO" v={storage.repo} />
            <Row k="GITHUB_BRANCH" v={storage.branch} />
          </>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-muted-dark">
            Saves go to <code className="rounded bg-mist px-1">data/*.json</code> on this machine. To edit the deployed site from its own dashboard, add{" "}
            <code className="rounded bg-mist px-1">GITHUB_TOKEN</code> (fine-grained, “Contents: read &amp; write” on the repo) and{" "}
            <code className="rounded bg-mist px-1">GITHUB_REPO=owner/name</code> to your host&apos;s environment.
          </p>
        )}
      </Card>

      <Card title="Change password" description="Sessions last 7 days. Changing the password keeps you signed in here and signs out every other device.">
        <ChangePassword source={password.source} updatedAt={password.updatedAt} mode={storage.mode} />
      </Card>
    </div>
  );
}
