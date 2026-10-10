"use client";

import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

/** Core strengths as a large typographic composition; words light up as the section scrolls. */
export function Strengths() {
  const { strengths } = useContent().education;
  const root = useRef<HTMLElement>(null);

  useGsapContext(root, ({ motion }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion) return;
    gsap.fromTo(
      q("[data-strength]"),
      { opacity: 0.16 },
      {
        opacity: 1,
        stagger: 0.12,
        ease: "none",
        scrollTrigger: { trigger: q("[data-strength-list]")[0], start: "top 75%", end: "bottom 45%", scrub: true },
      },
    );
  });

  const ring = `${strengths.join(" • ")} • `;

  return (
    <section ref={root} aria-labelledby="strengths-title" className="relative z-10 overflow-hidden bg-white py-24 lg:py-36">
      <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow>Core strengths</Eyebrow>
          <h2 id="strengths-title" className="mt-6 text-title font-semibold text-ink">What I bring to a team.</h2>
          <div aria-hidden className="relative mt-14 hidden aspect-square w-full max-w-[300px] lg:block">
            <svg viewBox="0 0 300 300" className="h-full w-full animate-spin-slow text-plum-700">
              <defs>
                <path id="ring" d="M150,150 m-120,0 a120,120 0 1,1 240,0 a120,120 0 1,1 -240,0" />
              </defs>
              <text className="fill-current text-[10.5px] tracking-[0.18em] uppercase">
                <textPath href="#ring" textLength="750">
                  {ring}
                </textPath>
              </text>
            </svg>
            <div className="absolute inset-[30%] rounded-full bg-gradient-primary opacity-90 blur-[2px]" />
            <div className="absolute inset-[30%] grid place-items-center rounded-full text-3xl font-semibold tracking-[-0.04em] text-white">AR</div>
          </div>
        </div>
        <ul data-strength-list className="flex flex-wrap content-start gap-x-5 gap-y-1 lg:col-span-8" aria-label="Core strengths">
          {strengths.map((s, i) => (
            <li key={s} data-strength className="text-[clamp(1.9rem,4.2vw,3.6rem)] leading-[1.12] font-semibold tracking-[-0.045em] text-ink">
              {s}
              {i < strengths.length - 1 ? <span aria-hidden className="ml-5 text-purple-500">/</span> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
