import type { ReactNode } from "react";
import { ARMark } from "./ARMark";

export function Chip({ children, tone = "light", className = "" }: { children: ReactNode; tone?: "light" | "dark" | "plum"; className?: string }) {
  const tones = {
    light: "border-[rgba(42,17,57,0.12)] bg-white text-ink",
    dark: "border-white/12 bg-white/[0.04] text-white/85",
    plum: "border-lavender-300/30 bg-plum-700/30 text-white",
  };
  return <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium ${tones[tone]} ${className}`}>{children}</span>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-[20px] bg-[linear-gradient(110deg,#f1edf4_8%,#e9e5ec_18%,#f1edf4_33%)] bg-[length:200%_100%] ${className}`} />;
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-center rounded-[28px] border border-dashed border-[rgba(42,17,57,0.18)] bg-white/60 px-6 py-20 text-center">
      <span className="mb-6 grid size-14 place-items-center rounded-2xl bg-mist text-plum-700">
        <ARMark title="" className="h-5 w-auto" />
      </span>
      <h3 className="text-title font-semibold text-ink">{title}</h3>
      {body ? <p className="mt-3 max-w-md text-muted-dark">{body}</p> : null}
      {action ? <div className="mt-8">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div role="alert" className="rounded-[24px] border border-[#c2416b]/25 bg-[#c2416b]/[0.06] p-6">
      <h3 className="font-semibold text-ink">{title}</h3>
      {body ? <p className="mt-2 text-muted-dark">{body}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
