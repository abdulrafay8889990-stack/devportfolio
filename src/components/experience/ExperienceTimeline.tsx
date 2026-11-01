"use client";

import { Check, MapPin } from "lucide-react";
import { useRef } from "react";
import type { Role } from "@/lib/schema";
import { useContent } from "@/components/ContentProvider";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

export function ExperienceCard({ role, expanded = false }: { role: Role; expanded?: boolean }) {
  const bullets = expanded ? role.bullets : role.bullets.slice(0, 2);
  return (
    <article className="rounded-[28px] border border-[rgba(20,20,23,0.08)] bg-white p-7 shadow-[0_30px_60px_-45px_rgba(20,20,23,0.45)] transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_40px_70px_-45px_rgba(20,20,23,0.55)] sm:p-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-muted-dark">
          {role.start} — {role.end}
        </p>
        {role.current ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-plum-700/10 px-3 py-1 text-xs font-medium text-plum-700">
            <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-purple-500" />
            Current role
          </span>
        ) : null}
      </div>
      <h3 className="mt-5 text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight font-semibold tracking-[-0.03em] text-ink">{role.company}</h3>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-dark">
        <span className="font-medium text-ink/80">{role.role}</span>
        <span aria-hidden className="size-1 rounded-full bg-muted" />
        <span className="inline-flex items-center gap-1.5">
          <MapPin aria-hidden className="size-3.5" />
          {role.location}
        </span>
      </p>
      <ul className="mt-6 space-y-3">
        {bullets.map((b) => (
          <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-muted-dark">
            <span aria-hidden className="mt-[9px] size-1.5 shrink-0 rounded-full bg-lavender-300" />
            {b}
          </li>
        ))}
      </ul>
      {expanded ? (
        <ul className="mt-7 flex flex-wrap gap-2" aria-label="Focus areas">
          {role.focus.map((f) => (
            <li key={f} data-tag className="rounded-full bg-mist px-3 py-1.5 text-xs font-medium text-plum-900">
              {f}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

/** Scroll-drawn vertical timeline. Current role = purple node; past roles = grey node with a check. */
export function ExperienceTimeline({ expanded = false }: { expanded?: boolean }) {
  const { experience } = useContent();
  const root = useRef<HTMLDivElement>(null);

  useGsapContext(root, ({ motion, desktop }) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    if (!motion) return;
    gsap.fromTo(
      q("[data-tl-progress]"),
      { scaleY: 0 },
      { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 60%", scrub: 0.4 } },
    );
    q("[data-tl-item]").forEach((item, i) => {
      const fromX = desktop ? (i % 2 === 0 ? -50 : 50) : 24;
      gsap.fromTo(
        item.querySelector("[data-tl-card]"),
        { autoAlpha: 0, x: fromX },
        { autoAlpha: 1, x: 0, duration: 0.9, scrollTrigger: { trigger: item, start: "top 78%", once: true } },
      );
      gsap.fromTo(
        item.querySelector("[data-tl-node]"),
        { scale: 0.4, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: 0.6, ease: "back.out(2)", scrollTrigger: { trigger: item, start: "top 70%", once: true } },
      );
    });
  });

  return (
    <div ref={root} className="relative">
      {/* line: left on mobile, centred on desktop */}
      <div aria-hidden className="absolute top-0 bottom-0 left-[15px] w-px bg-[rgba(20,20,23,0.12)] lg:left-1/2">
        <div data-tl-progress className="absolute inset-0 origin-top bg-gradient-to-b from-purple-500 via-plum-700 to-lavender-300" />
      </div>
      <ol className="relative space-y-12 lg:space-y-24">
        {experience.roles.map((role, i) => (
          <li key={role.company} data-tl-item className="relative grid pl-12 lg:grid-cols-2 lg:gap-24 lg:pl-0">
            <span
              data-tl-node
              aria-hidden
              className={`absolute top-8 left-0 grid size-[31px] place-items-center rounded-full border-4 border-offwhite lg:left-1/2 lg:-translate-x-1/2 ${
                role.current ? "bg-purple-500 shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-plum-700)_18%,transparent),0_0_30px_color-mix(in_srgb,var(--color-plum-700)_60%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-lavender-300)_40%,white)] text-white"
              }`}
            >
              {role.current ? <span className="size-2 rounded-full bg-white" /> : <Check className="size-3.5" strokeWidth={3} />}
            </span>
            <div data-tl-card className={i % 2 === 0 ? "lg:col-start-1" : "lg:col-start-2"}>
              <ExperienceCard role={role} expanded={expanded} />
            </div>
            <div className={`hidden lg:flex lg:items-start lg:pt-8 ${i % 2 === 0 ? "lg:col-start-2 lg:row-start-1" : "lg:col-start-1 lg:row-start-1 lg:justify-end"}`}>
              <p className="text-[clamp(3rem,6vw,5.5rem)] leading-none font-semibold tracking-[-0.05em] text-ink/[0.07]" aria-hidden>
                {role.start.split(" ")[1]}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
