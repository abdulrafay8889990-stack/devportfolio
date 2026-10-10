"use client";

import { useRef } from "react";
import { ExperienceTimeline } from "@/components/experience/ExperienceTimeline";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { useReveal } from "@/lib/motion/hooks";

export function ExperienceSection() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} id="experience" aria-labelledby="exp-title" className="relative z-10 bg-offwhite pb-24 lg:pb-36">
      <div className="container-x border-t border-[rgba(42,17,57,0.08)] pt-24 lg:pt-36">
        <SectionHeading
          id="exp-title"
          eyebrow="Career"
          lines={["Experience"]}
          align="split"
          intro="Professional web development roles in Karachi, building and supporting production web applications."
        />
        <div className="mt-16 lg:mt-24">
          <ExperienceTimeline />
        </div>
        <div data-reveal className="mt-16 flex justify-center">
          <LinkButton href="/experience" variant="ghost-light">
            Full Experience
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
