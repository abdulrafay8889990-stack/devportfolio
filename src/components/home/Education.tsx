"use client";

import { GraduationCap } from "lucide-react";
import { useRef } from "react";
import type { EducationItem } from "@/lib/schema";
import { useContent } from "@/components/ContentProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReveal } from "@/lib/motion/hooks";

export function EducationCard({ item, index }: { item: EducationItem; index: number }) {
  return (
    <li data-reveal className="relative pt-10">
      <span aria-hidden className={`absolute top-0 left-0 size-3 -translate-y-1/2 rounded-full ${index === 0 ? "bg-purple-500 shadow-[0_0_0_6px_rgba(145,83,156,0.15)]" : "border-2 border-purple-500 bg-white"}`} />
      <article className="h-full rounded-[28px] border border-[rgba(42,17,57,0.08)] bg-white p-7 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(42,17,57,0.5)] sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <span className="grid size-12 place-items-center rounded-2xl bg-mist text-plum-700">
            <GraduationCap aria-hidden className="size-5" strokeWidth={1.75} />
          </span>
          <p className="font-mono text-xs text-muted-dark">
            {item.start} — {item.end}
          </p>
        </div>
        <h3 className="mt-8 text-2xl font-semibold tracking-[-0.025em] text-ink">{item.school}</h3>
        <p className="mt-2 text-lg text-ink/80">{item.credential}</p>
        <p className="mt-1 text-muted-dark">{item.field}</p>
      </article>
    </li>
  );
}

export function Education() {
  const { education } = useContent();
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} aria-labelledby="edu-title" className="relative z-10 bg-offwhite py-24 lg:py-36">
      <div className="container-x">
        <SectionHeading id="edu-title" eyebrow="Education" lines={["Education"]} align="split" intro="Formal software engineering study running alongside professional work." />
        <div className="relative mt-16">
          <div aria-hidden className="absolute top-0 right-0 left-0 h-px bg-[rgba(42,17,57,0.12)]" />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {education.items.map((e, i) => (
              <EducationCard key={e.school} item={e} index={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
