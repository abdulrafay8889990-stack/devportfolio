"use client";

import { useRef } from "react";
import { gsap } from "@/lib/motion/gsap";
import { isLite, useGsapContext } from "@/lib/motion/hooks";

/** Oversized outlined text that slides horizontally with scroll — a decorative section opener. */
export function ScrollBand({ text, tone = "light", reverse = false, className = "" }: { text: string; tone?: "light" | "dark"; reverse?: boolean; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGsapContext(root, ({ motion, mobile }) => {
    // Huge stroked text re-rasterises on every scrubbed frame — keep it static on phones and slow devices.
    if (!motion || mobile || isLite() || !root.current) return;
    const track = root.current.querySelector("[data-band]");
    gsap.fromTo(
      track,
      { xPercent: reverse ? -30 : 0 },
      { xPercent: reverse ? 0 : -30, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.5 } },
    );
  });

  const stroke = tone === "dark" ? "rgba(255,255,255,0.14)" : "rgba(20,20,23,0.13)";
  return (
    <div ref={root} aria-hidden className={`pointer-events-none overflow-hidden select-none ${className}`}>
      <div
        data-band
        className="flex w-max gap-[0.4em] text-[clamp(4.5rem,13vw,12rem)] leading-[0.9] font-semibold tracking-[-0.045em] whitespace-nowrap text-transparent"
        style={{ WebkitTextStroke: `1.5px ${stroke}` }}
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="flex items-center gap-[0.4em]">
            {text}
            <span className="inline-block size-[0.18em] rounded-full" style={{ background: stroke }} />
          </span>
        ))}
      </div>
    </div>
  );
}
