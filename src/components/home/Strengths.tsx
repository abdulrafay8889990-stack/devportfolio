"use client";

import { Braces, Code2, Database, GitBranch, Layers3, Lightbulb, ServerCog, UsersRound } from "lucide-react";
import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

const icons = [Code2, ServerCog, Layers3, Braces, Database, GitBranch, Lightbulb, UsersRound];

export function Strengths() {
  const { strengths } = useContent().education;
  const root = useRef<HTMLElement>(null);

  useGsapContext(root, ({ motion, reduce }) => {
    if (!motion || reduce) return;
    const q = gsap.utils.selector(root.current);
    gsap.fromTo(q("[data-strength-heading]"), { autoAlpha: 0, y: 22 }, {
      autoAlpha: 1, y: 0, duration: 0.65, ease: "power3.out",
      scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
    });
    gsap.fromTo(q("[data-strength]"), { autoAlpha: 0, y: 22 }, {
      autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power3.out",
      scrollTrigger: { trigger: q("[data-strength-grid]")[0], start: "top 82%", once: true },
    });
  });

  return (
    <section ref={root} id="strengths" aria-labelledby="strengths-title" className="relative z-10 overflow-hidden bg-white py-20 sm:py-24 lg:py-32">
      <div aria-hidden className="absolute -top-44 right-[-10rem] size-[34rem] rounded-full bg-[radial-gradient(circle,rgba(145,83,156,0.12),transparent_68%)]" />
      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          <div data-strength-heading className="lg:col-span-4 lg:sticky lg:top-28">
            <Eyebrow>Core strengths</Eyebrow>
            <h2 id="strengths-title" className="mt-6 max-w-[12ch] text-[clamp(2.25rem,4.4vw,4.4rem)] leading-[0.96] font-semibold tracking-[-0.055em] text-ink">What I bring to a team.</h2>
            <p className="mt-7 max-w-sm text-[1rem] leading-7 text-muted-dark">Practical capabilities shaped through real product work across frontend, backend, APIs, and databases.</p>
          </div>
        <ul data-strength-grid className="lg:col-span-8" aria-label="Core strengths">
          {strengths.map((strength, index) => {
            const Icon = icons[index % icons.length];
            return <li key={strength} data-strength className="group flex items-center justify-between gap-4 border-t border-plum-900/12 py-5 text-ink transition-colors duration-300 hover:text-plum-700 sm:py-6"><div className="flex min-w-0 items-center gap-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-mist text-purple-500 transition-transform duration-300 group-hover:scale-110"><Icon aria-hidden className="size-4" /></span><h3 className="text-[clamp(1.35rem,3vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.045em]">{strength}</h3></div><span aria-hidden className="shrink-0 text-[clamp(1.5rem,3vw,2.8rem)] font-light text-purple-500 transition-transform duration-300 group-hover:translate-x-1">/</span></li>;
          })}
          <li aria-hidden className="border-t border-plum-900/12" />
        </ul>
        </div>
      </div>
    </section>
  );
}
