"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

type Props = {
  lines: ReactNode[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  /** "scroll" reveals when the heading enters the viewport; "load" reveals after `delay`. */
  trigger?: "scroll" | "load" | "manual";
  delay?: number;
  stagger?: number;
  id?: string;
};

/** Major heading with a per-line mask reveal (translateY 110% → 0, 60–100ms stagger). */
export function MaskHeading({ lines, as: Tag = "h2", className = "", trigger = "scroll", delay = 0, stagger = 0.085, id }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (trigger === "manual" || !ref.current) return;
      const inner = ref.current.querySelectorAll(".mask-line > span");
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          inner,
          { yPercent: 110, y: 0 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger,
            delay,
            ...(trigger === "scroll" ? { scrollTrigger: { trigger: ref.current, start: "top 85%", once: true } } : {}),
          },
        );
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set(inner, { yPercent: 0, y: 0 }));
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} data-mask="" className={className}>
      {lines.map((line, i) => (
        <span key={i} className="mask-line">
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  );
}
