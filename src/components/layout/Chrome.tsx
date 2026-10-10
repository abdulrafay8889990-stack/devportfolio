"use client";

import { useEffect, useRef } from "react";
import { ARMark } from "@/components/ui/ARMark";
import { useScrollProgress } from "@/lib/motion/hooks";

/**
 * First-load loader. It is server-rendered so there is no flash, and hidden by CSS on repeat
 * visits (html.ar-skip-loader, set by an inline script) and for reduced motion.
 * Total time on screen ≈ 1.2s.
 */
export function InitialLoader() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      sessionStorage.setItem("ar-loaded", "1");
    } catch {}
    const el = ref.current;
    if (!el) return;
    const t = window.setTimeout(() => {
      el.style.opacity = "0";
      el.style.visibility = "hidden";
      // Later client-side visits to the home page skip the loader offset.
      document.documentElement.classList.add("ar-skip-loader");
    }, 750);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      id="ar-loader"
      ref={ref}
      aria-hidden
      className="fixed inset-0 z-[90] grid place-items-center bg-ink transition-[opacity,visibility] duration-500 ease-[var(--ease-premium)]"
    >
      <div className="flex flex-col items-center gap-6 text-white">
        <ARMark title="" className="h-9 w-auto" />
        <span className="relative block h-px w-28 overflow-hidden bg-white/10">
          <span className="absolute inset-0 origin-left scale-x-0 animate-loader-fill bg-purple-500" />
        </span>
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
