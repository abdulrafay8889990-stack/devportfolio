"use client";

import { useEffect, useRef } from "react";
import { ARMark } from "@/components/ui/ARMark";
import { useScrollProgress } from "@/lib/motion/hooks";

const mix = (token: string, pct: number) => `color-mix(in srgb, var(--color-${token}) ${pct}%, transparent)`;

/** How long the first-load loader holds before fading; the hero intro is timed against it. */
export const LOADER_HOLD_MS = 1500;

/**
 * First-load loader: a glowing "AI orb" with a shimmering status word. It is server-rendered so
 * there is no flash, and hidden by CSS on repeat visits (html.ar-skip-loader, set by an inline
 * script) and for reduced motion. Total time on screen ≈ 2s.
 */
export function InitialLoader() {
  const ref = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      sessionStorage.setItem("ar-loaded", "1");
    } catch {}
    const el = ref.current;
    if (!el) return;
    const t = window.setTimeout(() => {
      el.style.opacity = "0";
      el.style.visibility = "hidden";
      if (orb.current) orb.current.style.transform = "scale(1.18)";
      // Later client-side visits to the home page skip the loader offset.
      document.documentElement.classList.add("ar-skip-loader");
    }, LOADER_HOLD_MS);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      id="ar-loader"
      ref={ref}
      aria-hidden
      className="fixed inset-0 z-[90] grid place-items-center bg-ink transition-[opacity,visibility] duration-500 ease-[var(--ease-premium)]"
    >
      <div className="flex flex-col items-center gap-10 text-white">
        <div ref={orb} className="relative size-[120px] transition-transform duration-500 ease-[var(--ease-premium)] sm:size-[140px]">
          {/* Outer halo — every colour comes from the theme tokens, so the dashboard theme re-colours the orb. */}
          <span
            className="absolute -inset-8 animate-orb-breathe rounded-full blur-xl"
            style={{ background: `radial-gradient(circle, ${mix("lavender-300", 45)}, ${mix("purple-500", 18)} 45%, transparent 70%)` }}
          />
          {/* Sphere: deep core, accent rim, rotating light */}
          <span
            className="absolute inset-0 overflow-hidden rounded-full"
            style={{
              background: `radial-gradient(circle at 50% 55%, var(--color-plum-900) 0%, color-mix(in srgb, var(--color-plum-900) 55%, var(--color-purple-500)) 42%, var(--color-purple-500) 70%, var(--color-lavender-300) 100%)`,
              boxShadow: `inset 0 0 24px ${mix("lavender-300", 55)}, 0 0 40px -6px ${mix("lavender-300", 70)}`,
            }}
          >
            <span
              className="absolute -inset-1/4 animate-orb-spin mix-blend-screen blur-md"
              style={{ background: `conic-gradient(from 0deg, transparent 0deg, ${mix("lavender-300", 90)} 70deg, transparent 140deg, rgba(255,255,255,0.55) 220deg, transparent 300deg)` }}
            />
            <span className="absolute inset-[18%] rounded-full" style={{ background: `radial-gradient(circle, ${mix("plum-900", 85)}, transparent 70%)` }} />
          </span>
          <span className="absolute inset-0 grid place-items-center">
            <span className="animate-text-shimmer bg-[linear-gradient(90deg,rgba(255,255,255,0.45)_0%,rgba(255,255,255,0.45)_40%,#fff_50%,rgba(255,255,255,0.45)_60%,rgba(255,255,255,0.45)_100%)] bg-[length:250%_100%] bg-clip-text text-[0.78rem] font-medium tracking-[0.02em] text-transparent sm:text-[0.85rem]">
              Generating
            </span>
          </span>
        </div>
        <ARMark title="" className="h-6 w-auto opacity-60" />
      </div>
    </div>
  );
}

/** Thin vertical reading-progress line on the right edge (desktop only). */
export function ScrollProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  useScrollProgress((p) => {
    if (bar.current) bar.current.style.transform = `scaleY(${p})`;
  });
  return (
    <div aria-hidden className="pointer-events-none fixed top-0 right-0 z-40 hidden h-full w-[2px] bg-white/[0.04] lg:block">
      <span ref={bar} className="block h-full w-full origin-top scale-y-0 bg-purple-500" />
    </div>
  );
}

/** Horizontal purple sweep used by route transitions. */
export function RouteSweep() {
  return (
    <span
      id="route-sweep"
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[75] h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-plum-700 via-purple-500 to-lavender-300"
    />
  );
}
