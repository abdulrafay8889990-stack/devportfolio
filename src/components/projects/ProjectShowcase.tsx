import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/schema";
import { hostname } from "@/lib/content-utils";
import { BrowserFrame, ProjectPicture } from "@/components/ui/Frames";
import { LinkButton } from "@/components/ui/Button";
import { TransitionLink } from "@/components/layout/TransitionLink";

function Meta({ project, index, tone }: { project: Project; index: number; tone: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className="flex flex-col">
      <div data-project-text className={`flex items-center gap-3 font-mono text-xs ${dark ? "text-white/45" : "text-muted-dark"}`}>
        <span>{String(index + 1).padStart(2, "0")}</span>
        <span aria-hidden className={`h-px w-8 ${dark ? "bg-white/20" : "bg-[rgba(20,20,23,0.2)]"}`} />
        <span className="label text-[11px]">{project.category}</span>
      </div>
      <h3 data-project-text className={`mt-6 text-[clamp(2rem,3.6vw,3.25rem)] leading-[1] font-semibold tracking-[-0.04em] ${dark ? "text-white" : "text-ink"}`}>
        {project.name}
      </h3>
      <p data-project-text className={`mt-4 text-lg ${dark ? "text-white/60" : "text-muted-dark"}`}>
        {project.overview || project.type}
      </p>
      {project.stack?.length ? (
        <ul data-project-text className="mt-6 flex flex-wrap gap-2">
          {project.stack.map((t) => (
            <li key={t} className={`rounded-full border px-3 py-1 text-xs ${dark ? "border-white/15 text-white/75" : "border-[rgba(20,20,23,0.14)] text-ink"}`}>
              {t}
            </li>
          ))}
        </ul>
      ) : null}
      <div data-project-text className="mt-9 flex flex-wrap items-center gap-3">
        <LinkButton href={`/projects/${project.slug}`} variant={dark ? "light" : "primary"} size="md">
          View Project
        </LinkButton>
        {project.liveUrl ? (
          <LinkButton href={project.liveUrl} external variant={dark ? "ghost-dark" : "ghost-light"} size="md">
            Live Preview
          </LinkButton>
        ) : null}
        {project.github ? (
          <LinkButton href={project.github} external variant={dark ? "ghost-dark" : "ghost-light"} size="md">
            GitHub
          </LinkButton>
        ) : null}
      </div>
    </div>
  );
}

function Media({ project, tone, priority = false }: { project: Project; tone: "light" | "dark"; priority?: boolean }) {
  return (
    <TransitionLink
      href={`/projects/${project.slug}`}
      data-cursor="VIEW"
      aria-label={`View ${project.name} project`}
      className="group/media block"
    >
      <div data-project-media className="transition-transform duration-500 ease-[var(--ease-premium)] group-hover/media:-translate-y-2.5">
        <BrowserFrame url={project.liveUrl ? hostname(project.liveUrl) : undefined} tone={tone}>
          <div className="aspect-[16/10] overflow-hidden">
            <ProjectPicture
              image={project.images.desktop}
              alt={`Screenshot of the ${project.name} website`}
              priority={priority}
              className="h-full w-full object-cover object-top"
              data-project-img=""
            />
          </div>
        </BrowserFrame>
      </div>
    </TransitionLink>
  );
}

/** Large homepage project panel — alternates between light, dark-purple and editorial treatments. */
export function ProjectShowcase({ project, index }: { project: Project; index: number }) {
  if (project.tone === "dark") {
    return (
      <article data-project className="on-dark relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-3 p-6 text-white shadow-[0_34px_80px_-44px_rgba(20,20,23,0.65)] sm:p-10 lg:p-14">
        <div aria-hidden className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(236,236,238,0.22),transparent_70%)]" />
        <div aria-hidden className="absolute inset-0 grid-lines opacity-20" />
        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Media project={project} tone="dark" />
          </div>
          <div className="lg:col-span-5">
            <Meta project={project} index={index} tone="dark" />
          </div>
        </div>
      </article>
    );
  }

  if (project.tone === "editorial") {
    return (
      <article data-project className="relative">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-12">
            <TransitionLink href={`/projects/${project.slug}`} data-cursor="VIEW" aria-label={`View ${project.name} project`} className="group/media block">
              <div data-project-media className="relative overflow-hidden rounded-[32px] bg-mist">
                <div className="aspect-[16/10] overflow-hidden sm:aspect-[21/10]">
                  <ProjectPicture
                    image={project.images.desktop}
                    alt={`Screenshot of the ${project.name} website`}
                    sizes="100vw"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-[var(--ease-premium)] group-hover/media:-translate-y-2.5"
                    data-project-img=""
                  />
                </div>
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(10,10,11,0.75))]" />
                <span className="absolute top-5 right-5 grid size-12 place-items-center rounded-full bg-white/90 text-ink backdrop-blur transition-transform duration-300 group-hover/media:rotate-45">
                  <ArrowUpRight aria-hidden className="size-5" />
                </span>
                <div className="absolute inset-x-6 bottom-6 sm:inset-x-10 sm:bottom-10">
                  <p data-project-text className="label text-white/70">
                    {String(index + 1).padStart(2, "0")} · {project.category}
                  </p>
                  <h3 data-project-text className="mt-3 text-[clamp(2rem,5vw,4.5rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-white">
                    {project.name}
                  </h3>
                </div>
              </div>
            </TransitionLink>
          </div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between lg:col-span-12">
            <p data-project-text className="max-w-xl text-lg text-muted-dark">
              {project.overview || project.type}
            </p>
            <div data-project-text className="flex flex-wrap gap-3">
              <LinkButton href={`/projects/${project.slug}`} size="md">
                View Project
              </LinkButton>
              {project.liveUrl ? (
                <LinkButton href={project.liveUrl} external variant="ghost-light" size="md">
                  Live Preview
                </LinkButton>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article data-project className="relative overflow-hidden rounded-[32px] border border-purple-500/18 bg-white p-6 shadow-[0_30px_70px_-48px_rgba(20,20,23,0.28)] sm:p-10 lg:p-14">
      <div aria-hidden className="absolute inset-0 grid-lines-light" />
      <div className={`relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14`}>
        <div className={`lg:col-span-5 ${index % 2 ? "lg:order-2" : ""}`}>
          <Meta project={project} index={index} tone="light" />
        </div>
        <div className={`lg:col-span-7 ${index % 2 ? "lg:order-1" : ""}`}>
          <Media project={project} tone="light" />
        </div>
      </div>
    </article>
  );
}
