"use client";

import { Code2, Database, Layers3, Lightbulb, Rocket, ShoppingBag, Sparkles, UsersRound, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { ScrollRevealText } from "@/components/ui/ScrollRevealText";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

const iconFor: [RegExp, LucideIcon][] = [
  [/full|stack/i, Layers3],
  [/front/i, Code2],
  [/back|data/i, Database],
  [/\bai\b|intelligen/i, Sparkles],
  [/deploy|host|cloud/i, Rocket],
  [/cms|commerce/i, ShoppingBag],
  [/team|collab/i, UsersRound],
];
const pickIcon = (title: string) => iconFor.find(([re]) => re.test(title))?.[1] ?? Lightbulb;
const firstWord = (s: string) => s.split(/\s+/)[0].toLowerCase();

export function Strengths() {
  const { education, experience } = useContent();
  const root = useRef<HTMLElement>(null);

  // Pair each strength with the matching technical summary (same leading word) for a one-line description.
  const items = education.strengths.map((title) => ({
    title,
    body: experience.technical.find((t) => firstWord(t.title) === firstWord(title))?.body ?? "",
  }));

  useGsapContext(root, ({ motion, reduce, desktop }) => {
    if (!motion || reduce) return;
    const q = gsap.utils.selector(root.current);
    if (!desktop) {
      // Phones/tablets: a single fade per row when it enters — nothing tied to every scroll frame.
      q("[data-strength]").forEach((row) =>
        gsap.fromTo(row.querySelectorAll("[data-strength-dim]"), { opacity: 0.22 }, { opacity: 1, duration: 0.6, scrollTrigger: { trigger: row, start: "top 85%", once: true } }),
      );
      return;
    }
    // Each row brightens as it scrolls through the reading line.
    q("[data-strength]").forEach((row) => {
      gsap.fromTo(
        row.querySelectorAll("[data-strength-dim]"),
        { opacity: 0.22 },
        { opacity: 1, ease: "none", scrollTrigger: { trigger: row, start: "top 88%", end: "top 58%", scrub: 0.4 } },
      );
    });
  });

  return (
    <section ref={root} id="strengths" aria-labelledby="strengths-title" className="relative z-10 overflow-clip bg-white py-16 sm:py-24">
      <div aria-hidden className="absolute -top-44 right-[-10rem] size-[34rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-plum-700)_12%,transparent),transparent_68%)]" />
      <div className="container-x relative grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:col-span-5">
          <Eyebrow>Core strengths</Eyebrow>
          <MaskHeading id="strengths-title" lines={["What I bring", "to a team."]} className="mt-6 text-[clamp(2.25rem,4.2vw,4rem)] leading-[0.98] font-semibold tracking-[-0.05em] text-ink" />
          <ScrollRevealText
            text="Practical capabilities shaped through real product work — from MERN interfaces and Python APIs to AI-powered features and apps deployed live."
            className="mt-7 max-w-md text-[clamp(1.1rem,1.5vw,1.3rem)] leading-[1.55] tracking-[-0.01em] text-ink"
          />
        </div>

        <ol className="lg:col-span-7" aria-label="Core strengths">
          {items.map(({ title, body }, index) => {
            const Icon = pickIcon(title);
            return (
              <li key={title} data-strength className="group grid grid-cols-[auto_1fr] gap-x-4 border-t border-plum-900/12 py-5 last:border-b sm:gap-x-6 sm:py-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-mist text-plum-700 transition-[transform,background-color,color] duration-300 group-hover:scale-105 group-hover:bg-ink group-hover:text-white">
                  <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                </span>
                <div data-strength-dim>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-[clamp(1.35rem,2.3vw,2rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-ink">{title}</h3>
                    <span className="shrink-0 font-mono text-xs text-muted-dark">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  {body ? <p className="mt-2 line-clamp-2 max-w-xl text-[15px] leading-relaxed text-muted-dark sm:line-clamp-none">{body}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
