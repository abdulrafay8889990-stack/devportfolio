"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { useMemo } from "react";
import type { Project } from "@/lib/schema";
import { hostname, projectCategoriesIn } from "@/lib/content-utils";
import { useContent } from "@/components/ContentProvider";
import { BrowserFrame, ProjectPicture } from "@/components/ui/Frames";
import { EmptyState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { TransitionLink } from "@/components/layout/TransitionLink";

const ease = [0.22, 1, 0.36, 1] as const;

export function ProjectCard({ project, index, wide }: { project: Project; index: number; wide: boolean }) {
  const dark = project.tone === "dark";
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-[32px] border transition-[box-shadow,border-color] duration-300 hover:shadow-[0_40px_80px_-50px_rgba(42,17,57,0.6)] ${
      dark ? "on-dark border-white/10 bg-[radial-gradient(120%_120%_at_10%_0%,#562868,#2a1139_50%,#15101a)] text-white" : "border-[rgba(42,17,57,0.08)] bg-mist text-ink"
    }`}>
      <TransitionLink href={`/projects/${project.slug}`} data-cursor="VIEW" className="block p-4 pb-0 sm:p-6 sm:pb-0" aria-label={`View ${project.name} case study`}>
        <div className="transition-transform duration-500 ease-[var(--ease-premium)] group-hover:-translate-y-2.5">
          <BrowserFrame url={project.liveUrl ? hostname(project.liveUrl) : undefined} tone={dark ? "dark" : "light"}>
            {/* Narrow cards use the real mobile capture (portrait) so both columns share a height. */}
            <div className={wide ? "aspect-[16/9]" : "aspect-[16/10] lg:aspect-square"}>
              {!wide && project.images.mobile ? (
                <>
                  <ProjectPicture
                    image={project.images.mobile}
                    alt={`Screenshot of the ${project.name} website, mobile layout`}
                    sizes="(min-width: 1024px) 33vw, 1px"
                    className="hidden h-full w-full object-cover object-top lg:block"
                  />
                  <ProjectPicture
                    image={project.images.desktop}
                    alt={`Screenshot of the ${project.name} website`}
                    sizes="(min-width: 1024px) 1px, 100vw"
                    className="h-full w-full object-cover object-top lg:hidden"
                  />
                </>
              ) : (
                <ProjectPicture
                  image={project.images.desktop}
                  alt={`Screenshot of the ${project.name} website`}
                  sizes={wide ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
                  className="h-full w-full object-cover object-[0%_0%]"
                />
              )}
            </div>
          </BrowserFrame>
        </div>
      </TransitionLink>
      <div className={`flex flex-1 flex-col justify-end gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8 ${wide ? "" : "lg:flex-col lg:items-start lg:justify-end"}`}>
        <div>
          <p className={`label text-[11px] ${dark ? "text-white/50" : "text-muted-dark"}`}>
            {String(index + 1).padStart(2, "0")} · {project.category}
          </p>
          <h2 className="mt-3 text-[clamp(1.6rem,2.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.035em]">
            <TransitionLink href={`/projects/${project.slug}`} className="hover:underline hover:decoration-1 hover:underline-offset-4">
              {project.name}
            </TransitionLink>
          </h2>
          <p className={`mt-1.5 ${dark ? "text-white/60" : "text-muted-dark"}`}>{project.type}</p>
        </div>
        {project.liveUrl ? (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
            dark ? "border-white/15 hover:bg-white/10" : "border-[rgba(42,17,57,0.15)] bg-white hover:border-plum-700/40"
          }`}
        >
          Live Preview
          <ArrowUpRight aria-hidden className="size-4" />
          <span className="sr-only">(opens {project.name} in a new tab)</span>
        </a>
        ) : null}
      </div>
    </article>
  );
}

/** Filterable editorial grid. The active filter lives in `?filter=` so it survives reloads/sharing. */
export function ProjectExplorer() {
  const { projects } = useContent();
  const projectCategories = useMemo(() => projectCategoriesIn(projects), [projects]);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const showFilters = projectCategories.length >= 2;
  const raw = params.get("filter");
  const active = raw && (projectCategories as string[]).includes(raw) ? raw : "All";
  const list = useMemo(() => (active === "All" ? projects : projects.filter((p) => p.category === active)), [active, projects]);

  const setFilter = (f: string) => {
    const q = new URLSearchParams(params.toString());
    if (f === "All") q.delete("filter");
    else q.set("filter", f);
    const qs = q.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const filters = ["All", ...projectCategories];

  return (
    <div>
      {showFilters ? (
        <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
          <LayoutGroup id="filters">
            {filters.map((f) => {
              const on = f === active;
              const count = f === "All" ? projects.length : projects.filter((p) => p.category === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f)}
                  className={`relative rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-200 ${
                    on ? "border-transparent text-white" : "border-[rgba(42,17,57,0.14)] bg-white text-ink hover:border-plum-700/40"
                  }`}
                >
                  {on ? <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.4, ease }} /> : null}
                  <span className="relative">
                    {f} <span className={`ml-1 font-mono text-xs ${on ? "text-white/60" : "text-muted-dark"}`}>{count}</span>
                  </span>
                </button>
              );
            })}
          </LayoutGroup>
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Showing {list.length} {list.length === 1 ? "project" : "projects"}
        {active !== "All" ? ` in ${active}` : ""}
      </p>

      {list.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            title="No projects in this category yet"
            body="Try another filter — or view everything."
            action={<Button onClick={() => setFilter("All")} variant="primary">Show all work</Button>}
          />
        </div>
      ) : (
        <motion.ul layout className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => {
              // Editorial rhythm: wide, narrow / narrow, wide …
              const pattern = i % 4;
              const wide = pattern === 0 || pattern === 3;
              return (
                <motion.li
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.98, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.5, ease }}
                  className={list.length === 1 ? "lg:col-span-6" : wide ? "lg:col-span-4" : "lg:col-span-2"}
                >
                  <ProjectCard project={p} index={projects.indexOf(p)} wide={wide || list.length === 1} />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
