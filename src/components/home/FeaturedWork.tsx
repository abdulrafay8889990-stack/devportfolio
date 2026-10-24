"use client";

import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { featuredProjects, statValue, visibleProjects } from "@/lib/content-utils";
import { ProjectShowcase } from "@/components/projects/ProjectShowcase";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { ScrollBand } from "@/components/ui/ScrollBand";
import { useProjectReveal, useReveal } from "@/lib/motion/hooks";

export function FeaturedWork() {
  const { projects, profile } = useContent();
  const projectStat = profile.stats.find((s) => /project/i.test(s.label));
  const delivered = projectStat ? statValue(projectStat.value, projects) : "";
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  useProjectReveal(root);

  return (
    <section ref={root} id="work" aria-labelledby="work-title" className="relative z-10 overflow-hidden bg-offwhite pb-20 sm:pb-24 lg:pb-32">
      <ScrollBand text="Selected work" className="pt-16 lg:pt-24" />
      <div className="container-x -mt-10 lg:-mt-20">
        <div data-story-node="DEVELOP">
          <SectionHeading
            id="work-title"
            eyebrow="Work"
            lines={["Selected Work"]}
            align="split"
            intro="A selection of applications, platforms and digital experiences."
          />
        </div>
        <div className="mt-14 flex flex-col gap-7 lg:mt-20 lg:gap-10">
          {featuredProjects(projects).map((p, i) => (
            <ProjectShowcase key={p.slug} project={p} index={i} />
          ))}
        </div>
        <div data-story-node="SHIP" data-reveal className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-[rgba(20,20,23,0.1)] pt-10 sm:flex-row sm:items-center">
          <p className="text-lg text-muted-dark">
            {delivered
              ? `${delivered} projects delivered — ${visibleProjects(projects).length} showcased here with real screenshots and device photos.`
              : `${visibleProjects(projects).length} projects in total — screenshots captured from the deployed sites.`}
          </p>
          <LinkButton href="/projects" variant="ghost-light">
            View All Work
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
