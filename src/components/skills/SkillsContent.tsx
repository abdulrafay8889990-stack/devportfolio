"use client";

import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SkillGroupCard, SkillsConstellation } from "./SkillsConstellation";
import { TechMarquee } from "@/components/home/TechMarquee";
import { useReveal } from "@/lib/motion/hooks";

export function SkillsContent() {
  const skillGroups = useContent().skills.groups;
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root}>
      <section aria-labelledby="const-title" className="relative z-10 bg-offwhite py-24 lg:py-32">
        <div className="container-x">
          <SectionHeading id="const-title" eyebrow="Explore" lines={["Pick a layer."]} align="split" intro="Choose a category to bring its technologies forward." />
          <div className="mt-14">
            <SkillsConstellation />
          </div>
        </div>
      </section>
      <TechMarquee />
      <section aria-labelledby="groups-title" className="relative z-10 bg-offwhite py-24 lg:py-32">
        <div className="container-x">
          <SectionHeading id="groups-title" eyebrow="All skills" lines={["Every tool,", "grouped."]} />
          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {skillGroups.map((g, i) => (
              <SkillGroupCard key={g.id} group={g} index={i} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
