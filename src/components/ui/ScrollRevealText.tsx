"use client";

import { useRef } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

type Props = {
  text: string;
  as?: "p" | "h2" | "h3";
  className?: string;
};

/**
 * Scroll-scrubbed reading reveal: words start dim and brighten one by one as the block scrolls
 * through the viewport. Renders at full opacity until motion is allowed, so it needs no pre-hide.
 */
export function ScrollRevealText({ text, as: Tag = "p", className = "" }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useGsapContext(ref, ({ motion, reduce }) => {
    if (!motion || reduce || !ref.current) return;
    gsap.fromTo(
      ref.current.querySelectorAll("[data-word]"),
      { opacity: 0.18 },
      {
        opacity: 1,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top 80%", end: "bottom 45%", scrub: 0.5 },
      },
    );
  });

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <span key={i} data-word className="inline">
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </Tag>
  );
}
