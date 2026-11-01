"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

type Node = { label: string; y: number };

/**
 * Signature scroll line: IDEA → DESIGN → DEVELOP → SHIP.
 * Children mark their anchor points with `data-story-node="IDEA"` etc. The path is measured in
 * pixels, drawn in grey, and a purple copy is scrubbed by scroll. Nodes light up as the line
 * reaches them. Rendered on wide screens only (it lives in the page gutter).
 */
export function StoryLine({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ h: number; nodes: Node[]; d: string } | null>(null);

  const measure = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const h = el.offsetHeight;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>("[data-story-node]")).map((n) => ({
      label: n.dataset.storyNode ?? "",
      y: Math.round(n.getBoundingClientRect().top + window.scrollY - top),
    }));
    // Gentle S-curves between nodes, swinging ±10px around x=24.
    let d = `M 24 0`;
    let prevY = 0;
    [...nodes.map((n) => n.y), h].forEach((y, i) => {
      const swing = i % 2 === 0 ? 10 : -10;
      const mid = (prevY + y) / 2;
      d += ` C ${24 + swing} ${prevY + (mid - prevY) * 0.6}, ${24 - swing} ${mid + (y - mid) * 0.4}, 24 ${y}`;
      prevY = y;
    });
    setGeo({ h, nodes, d });
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  useGsapContext(
    wrap,
    ({ reduce }) => {
      const el = wrap.current;
      if (!el || !geo) return;
      const active = el.querySelector<SVGPathElement>("[data-story-active]");
      const dots = gsap.utils.toArray<HTMLElement>("[data-story-dot]", el);
      if (!active) return;
      if (reduce) {
        gsap.set(active, { drawSVG: "100%" });
        dots.forEach((d) => d.setAttribute("data-on", "true"));
        return;
      }
      gsap.set(active, { drawSVG: "0%" });
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 65%",
        end: "bottom 65%",
        scrub: 0.5,
        onUpdate: (self) => {
          gsap.set(active, { drawSVG: `${self.progress * 100}%` });
          dots.forEach((dot, i) => {
            const on = self.progress * geo.h >= geo.nodes[i].y - 2;
            if ((dot.dataset.on === "true") !== on) dot.dataset.on = String(on);
          });
        },
      });
      return () => st.kill();
    },
    [geo],
  );

  return (
    <div ref={wrap} className="relative">
      {children}
      {geo ? (
        <div aria-hidden className="pointer-events-none absolute top-0 left-[max(8px,calc((100vw-1360px)/2-24px))] z-20 hidden w-12 min-[1440px]:block" style={{ height: geo.h }}>
          <svg width="48" height={geo.h} viewBox={`0 0 48 ${geo.h}`} fill="none" className="absolute inset-0 overflow-visible">
            <path d={geo.d} className="stroke-haze" strokeWidth="1.25" />
            <path data-story-active d={geo.d} className="stroke-plum-700" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
          {geo.nodes.map((n) => (
            <div key={n.label} data-story-dot className="group/dot absolute left-6 -translate-x-1/2 -translate-y-1/2" style={{ top: n.y }}>
              <span className="block size-3 rounded-full border border-haze bg-white transition-all duration-500 group-data-[on=true]/dot:scale-125 group-data-[on=true]/dot:border-purple-500 group-data-[on=true]/dot:bg-purple-500 group-data-[on=true]/dot:shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-plum-700)_15%,transparent)]" />
              <span className="label absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 rotate-180 text-[10px] whitespace-nowrap [writing-mode:vertical-rl] text-muted transition-colors duration-500 group-data-[on=true]/dot:text-plum-700">
                {n.label}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
