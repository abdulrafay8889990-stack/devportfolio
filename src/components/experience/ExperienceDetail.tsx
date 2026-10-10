"use client";

import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { ExperienceTimeline } from "./ExperienceTimeline";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReveal } from "@/lib/motion/hooks";

export function ExperienceDetail() {
  const { experience } = useContent();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <section aria-labelledby="roles-title" className="relative z-10 bg-offwhite py-24 lg:py-36">
        <div className="container-x">
          <SectionHeading id="roles-title" eyebrow="Roles" lines={["Professional", "experience."]} align="split" intro="Responsibilities as listed on my CV." />
          <div className="mt-16 lg:mt-24">
            <ExperienceTimeline expanded />
          </div>
        </div>
      </section>
      <section aria-labelledby="tech-exp-title" className="relative z-10 bg-white py-24 lg:py-36">
        <div className="container-x">
          <SectionHeading id="tech-exp-title" eyebrow="Selected technical experience" lines={["The kind of work", "I take on."]} />
          <div className="mt-16 grid gap-4 lg:grid-cols-2">
            {experience.technical.map((t, i) => (
              <article key={t.title} data-reveal className={`rounded-[32px] p-8 sm:p-12 ${i === 0 ? "on-dark bg-ink text-white" : "bg-mist text-ink"}`}>
                <p className={`font-mono text-xs ${i === 0 ? "text-lavender-300" : "text-plum-700"}`}>{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-8 text-[clamp(1.6rem,2.6vw,2.25rem)] leading-tight font-semibold tracking-[-0.03em]">{t.title}</h3>
                <p className={`mt-5 text-lg leading-relaxed ${i === 0 ? "text-white/70" : "text-muted-dark"}`}>{t.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
