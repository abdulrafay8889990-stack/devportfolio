"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

let firstMount = true;

/**
 * Route "in" transition. The template remounts on every navigation: the new page rises 12px → 0
 * while the purple sweep finishes off to the right. The very first load is left to the loader/hero.
 */
export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const sweep = document.getElementById("route-sweep");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (firstMount || reduce) {
        // Deferred so React StrictMode's double-invoke in dev still sees the first mount.
        window.setTimeout(() => (firstMount = false), 0);
        if (sweep) gsap.set(sweep, { scaleX: 0 });
        return;
      }
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.35,
          // Transforms on this wrapper would break position:fixed pins — always clear them.
          clearProps: "transform,opacity,visibility",
          onComplete: () => ScrollTrigger.refresh(),
        },
      );
      if (sweep) {
        gsap.to(sweep, { scaleX: 1, duration: 0.15 });
        gsap.to(sweep, { transformOrigin: "100% 50%", scaleX: 0, duration: 0.45, delay: 0.15, ease: "power2.inOut" });
      }
    },
    { scope: ref },
  );

  return (
    <div id="page-root" ref={ref}>
      {children}
    </div>
  );
}
