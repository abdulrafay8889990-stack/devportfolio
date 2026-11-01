"use client";

import type { FormStatus } from "./ContactForm";

/**
 * Abstract communication node — layered purple glass panes around a core.
 * Idle: panes drift apart. Submitting: core pulses. Success: panes align and the core lights up.
 * Pure CSS 3D (no extra WebGL context on this page).
 */
export function ContactNode({ status }: { status: FormStatus }) {
  const done = status === "success";
  const busy = status === "submitting";
  const panes = [
    { z: -60, r: -14, c: "from-plum-900/80 to-violet-800/60" },
    { z: -20, r: -6, c: "from-plum-700/70 to-purple-500/50" },
    { z: 20, r: 4, c: "from-purple-500/50 to-lavender-300/40" },
    { z: 60, r: 12, c: "from-lavender-300/40 to-white/20" },
  ];
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[340px] [perspective:900px]">
      <div className={`absolute inset-0 rounded-full transition-opacity duration-1000 bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-plum-700)_41%,var(--color-lavender-300)_19%),transparent_65%)] ${done ? "opacity-100" : "opacity-60"}`} />
      <div
        className="relative h-full w-full transition-transform duration-[1200ms] ease-[var(--ease-premium)] [transform-style:preserve-3d] motion-safe:animate-[node-float_9s_ease-in-out_infinite]"
        style={{ transform: done ? "rotateX(8deg) rotateY(-8deg)" : "rotateX(18deg) rotateY(-28deg)" }}
      >
        {panes.map((p, i) => (
          <div
            key={i}
            className={`absolute inset-[22%] rounded-[30%] border border-white/25 bg-gradient-to-br ${p.c} shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-[1200ms] ease-[var(--ease-premium)]`}
            style={{
              transform: done ? `translateZ(${p.z * 0.35}px) rotate(0deg)` : `translateZ(${p.z}px) rotate(${p.r}deg)`,
              transitionDelay: `${i * 60}ms`,
            }}
          />
        ))}
        <div className="absolute inset-0 grid place-items-center" style={{ transform: "translateZ(80px)" }}>
          <span
            className={`grid size-16 place-items-center rounded-full border border-white/40 transition-all duration-700 ${
              done ? "scale-110 bg-white text-plum-700 shadow-[0_0_60px_color-mix(in_srgb,var(--color-lavender-300)_90%,transparent)]" : "bg-white/15 text-white"
            } ${busy ? "motion-safe:animate-pulse" : ""}`}
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {done ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M4 6h16v12H4zM4 7l8 6 8-6" />}
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}
