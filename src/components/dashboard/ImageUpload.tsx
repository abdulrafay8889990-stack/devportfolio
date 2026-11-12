"use client";

import { FileUp, ImageUp, Loader2 } from "lucide-react";
import { useRef, useState } from "react";

type Result = { src: string; width?: number; height?: number };

/** Uploads to /api/admin/upload; the server converts images to AVIF + WebP. */
export function ImageUpload({
  label,
  kind,
  slug,
  name,
  preview,
  accept = "image/*",
  onUploaded,
  hint,
}: {
  label: string;
  kind: "desktop" | "mobile" | "gallery" | "profile" | "hero" | "about" | "resume" | "award";
  slug?: string;
  /** Used to name uploaded resume files ("<name>-Resume.pdf"). */
  name?: string;
  preview?: string;
  accept?: string;
  onUploaded: (r: Result) => void;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [bust, setBust] = useState(0);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    if (slug) fd.append("slug", slug);
    if (name) fd.append("name", name);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as Result & { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Upload failed");
      onUploaded(json);
      setBust(Date.now());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-ink">{label}</p>
      <div className="flex items-center gap-4 rounded-2xl border border-[rgba(20,20,23,0.12)] bg-white p-3">
        {preview && kind !== "resume" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${preview}.webp${bust ? `?v=${bust}` : ""}`} alt="" className="h-16 w-24 shrink-0 rounded-lg bg-mist object-cover object-top" />
        ) : (
          <span className="grid h-16 w-24 shrink-0 place-items-center rounded-lg bg-mist text-plum-700">
            {kind === "resume" ? <FileUp className="size-5" /> : <ImageUp className="size-5" />}
          </span>
        )}
        <div className="min-w-0 flex-1 text-xs text-muted-dark">
          {preview ? <p className="truncate font-mono">{preview}</p> : <p>{kind === "resume" ? "Choose a PDF file" : "No file yet"}</p>}
          {hint ? <p className="mt-0.5">{hint}</p> : null}
          {error ? <p className="mt-0.5 text-[#b42357]">{error}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-ink px-3.5 py-2 text-sm font-medium text-white hover:bg-plum-900 disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : kind === "resume" ? <FileUp className="size-4" /> : <ImageUp className="size-4" />}
          {busy ? "Uploading…" : kind === "resume" ? "Upload PDF" : "Upload"}
        </button>
        <input
          ref={input}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
