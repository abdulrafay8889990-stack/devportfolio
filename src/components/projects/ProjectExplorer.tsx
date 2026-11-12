"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import type { Project } from "@/lib/schema";
import { hostname, projectCategoriesIn, visibleProjects, screenshotAlt } from "@/lib/content-utils";
import { useContent } from "@/components/ContentProvider";
import { BrowserFrame, ProjectPicture } from "@/components/ui/Frames";
import { EmptyState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { TransitionLink } from "@/components/layout/TransitionLink";

const ease = [0.22, 1, 0.36, 1] as const;

const externalLink =
  "inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-purple-500/35 bg-white px-4 py-2 text-sm font-medium transition-colors hover:border-purple-500 hover:text-plum-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[32px] border border-purple-500/20 bg-white text-ink transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-purple-500/55 hover:shadow-[0_40px_80px_-50px_rgba(20,20,23,0.38)]">
      <span aria-hidden className="absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-0 bg-gradient-3 transition-transform duration-300 group-hover:scale-x-100" />
      <TransitionLink href={`/projects/${project.slug}`} data-cursor="VIEW" className="block p-4 pb-0 sm:p-6 sm:pb-0" aria-label={`View ${project.name} case study`}>
        <div className="transition-transform duration-500 ease-[var(--ease-premium)] group-hover:-translate-y-2.5">
          <BrowserFrame url={project.liveUrl ? hostname(project.liveUrl) : undefined} tone="light">
            <div className="aspect-[16/9] overflow-hidden">
              <ProjectPicture
                image={project.images.desktop}
                alt={screenshotAlt(project)}
                sizes="(min-width: 1280px) 31vw, (min-width: 768px) 48vw, 100vw"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </BrowserFrame>
        </div>
      </TransitionLink>
      <div className="flex flex-1 flex-col justify-end gap-6 p-6 sm:p-8">
        <div>
          <p className="label text-[11px] text-muted-dark">
            {String(index + 1).padStart(2, "0")} · {project.category}
          </p>
          <h2 className="mt-3 text-[clamp(1.6rem,2.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.035em]">
            <TransitionLink href={`/projects/${project.slug}`} className="hover:underline hover:decoration-1 hover:underline-offset-4">
              {project.name}
            </TransitionLink>
          </h2>
          <p className="mt-1.5 text-sm font-medium text-plum-700">{project.type}</p>
          {project.overview ? <p className="mt-4 line-clamp-3 text-[15px] leading-relaxed text-muted-dark">{project.overview}</p> : null}
          {project.stack.length ? (
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technology stack">
              {project.stack.map((t) => (
                <li key={t} className="rounded-full border border-[rgba(20,20,23,0.14)] px-2.5 py-0.5 text-xs text-ink">
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {project.liveUrl || project.github ? (
          <div className="flex flex-wrap gap-2">
            {project.liveUrl ? (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={externalLink}>
                Live Demo
                <ArrowUpRight aria-hidden className="size-4" />
                <span className="sr-only">(opens {project.name} in a new tab)</span>
              </a>
            ) : null}
            {project.github ? (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className={externalLink}>
                GitHub
                <ArrowUpRight aria-hidden className="size-4" />
                <span className="sr-only">(opens the {project.name} repository in a new tab)</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

// `?filter=` is read from window.location rather than useSearchParams(): that hook makes a statically
// generated page bail out to client rendering, which left crawlers (no JS) with an empty project grid.
const filterListeners = new Set<() => void>();
function subscribeFilter(cb: () => void) {
  filterListeners.add(cb);
  window.addEventListener("popstate", cb);
  return () => {
    filterListeners.delete(cb);
    window.removeEventListener("popstate", cb);
  };
}
const readFilter = () => new URLSearchParams(window.location.search).get("filter");
const serverFilter = () => null;

/** Filterable editorial grid. The active filter lives in `?filter=` so it survives reloads/sharing. */
export function ProjectExplorer() {
  const { projects: allProjects } = useContent();
  const projects = useMemo(() => visibleProjects(allProjects), [allProjects]);
  const projectCategories = useMemo(() => projectCategoriesIn(projects), [projects]);
  const showFilters = projectCategories.length >= 2;
  const raw = useSyncExternalStore(subscribeFilter, readFilter, serverFilter);
  const active = raw && (projectCategories as string[]).includes(raw) ? raw : "All";
  const list = useMemo(() => (active === "All" ? projects : projects.filter((p) => p.category === active)), [active, projects]);

  const setFilter = (f: string) => {
    const url = new URL(window.location.href);
    if (f === "All") url.searchParams.delete("filter");
    else url.searchParams.set("filter", f);
    // Next.js syncs history.replaceState with its router; no scroll, no refetch.
    window.history.replaceState(null, "",`${url.pathname}${url.search}${url.hash}`);
    filterListeners.forEach((cb) => cb());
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
                    on ? "border-purple-500 bg-purple-500 text-white" : "border-purple-500/25 bg-white text-ink hover:border-purple-500/65"
                  }`}
                >
                  {on ? <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-purple-500" transition={{ duration: 0.4, ease }} /> : null}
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
        <motion.ul layout className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p) => (
                <motion.li
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.98, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.5, ease }}
                  className="h-full"
                >
                  <ProjectCard project={p} index={projects.indexOf(p)} />
                </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
