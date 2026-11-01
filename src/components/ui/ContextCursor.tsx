"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion/gsap";

/**
 * Contextual cursor label. The system cursor stays visible everywhere; this pill only appears
 * over elements that declare `data-cursor="VIEW"` (project previews) or `data-cursor="DRAG"`.
 */
export function ContextCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const xTo = gsap.quickTo(el, "x", { duration: reduce ? 0 : 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: reduce ? 0 : 0.35, ease: "power3.out" });
    let active: string | null = null;

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = (e.target as Element | null)?.closest?.<HTMLElement>("[data-cursor]");
      const label = target?.dataset.cursor ?? null;
      if (label !== active) {
        active = label;
        if (label && labelRef.current) labelRef.current.textContent = label;
        gsap.to(el, { scale: label ? 1 : 0.4, autoAlpha: label ? 1 : 0, duration: 0.25, ease: "power3.out" });
      }
    };
    const onLeave = () => {
      active = null;
      gsap.to(el, { autoAlpha: 0, scale: 0.4, duration: 0.2 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[80] invisible opacity-0"
      style={{ willChange: "transform" }}
    >
      <span
        ref={labelRef}
        className="label grid h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-plum-900/90 text-[11px] text-white shadow-[0_10px_40px_-10px_color-mix(in_srgb,var(--color-plum-700)_80%,transparent)] backdrop-blur-md"
      >
        VIEW
      </span>
    </div>
  );
}
