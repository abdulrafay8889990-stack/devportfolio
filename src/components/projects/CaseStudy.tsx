"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import type { Project } from "@/lib/schema";
import { hostname } from "@/lib/content-utils";
import { BrowserFrame, PhoneFrame, ProjectPicture } from "@/components/ui/Frames";
import { LinkButton } from "@/components/ui/Button";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext, useParallax, useReveal, useScrollProgress } from "@/lib/motion/hooks";

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} data-reveal className="scroll-mt-32 border-t border-[rgba(20,20,23,0.12)] py-12 first:border-t-0 first:pt-0">
      <h2 id={`${id}-h`} className="label text-plum-700">
        {title}
      </h2>
      <div className="mt-5 text-lg leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="mt-[11px] size-1.5 shrink-0 rounded-full bg-purple-500" />
          {i}
        </li>
      ))}
    </ul>
  );
}

/** Case-study layout. Every section renders only when its data exists in content/projects.ts. */
export function CaseStudy({ project, next }: { project: Project; next: Project }) {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  useReveal(root, [project.slug]);
  useParallax(root, [project.slug]);
  useScrollProgress((p) => {
    if (progress.current) progress.current.style.transform = `scaleY(${p})`;
  }, root);

  useGsapContext(
    root,
    ({ motion }) => {
      const q = gsap.utils.selector(root.current);
      if (!motion) return;
      gsap.fromTo(q("[data-cs-fade]"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.7, delay: 0.4 });
      gsap.fromTo(
        q("[data-cs-hero-media]"),
        { clipPath: "inset(8% 6% 0% 6% round 32px)", autoAlpha: 0 },
        { clipPath: "inset(0% 0% 0% 0% round 32px)", autoAlpha: 1, duration: 1.2, delay: 0.55 },
      );
      gsap.fromTo(q("[data-cs-hero-img]"), { scale: 1.06 }, { scale: 1, duration: 1.6, delay: 0.55 });
      gsap.fromTo(q("[data-cs-tag]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.5, delay: 0.7 });
    },
    [project.slug],
  );

  const meta: [string, ReactNode][] = [
    ["Category", project.category],
    ["Type", project.type],
    ...(project.year ? ([["Year", project.year]] as [string, ReactNode][]) : []),
    ...(project.role ? ([["Role", project.role]] as [string, ReactNode][]) : []),
    ...(project.liveUrl
      ? ([
          [
            "Live site",
            <a key="live" href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-plum-700 underline-offset-4 hover:underline">
              {hostname(project.liveUrl)}
              <ArrowUpRight aria-hidden className="size-3.5" />
            </a>,
          ],
        ] as [string, ReactNode][])
      : []),
  ];

  return (
    <div ref={root}>
      <div aria-hidden className="pointer-events-none fixed top-0 left-0 z-40 hidden h-full w-[2px] bg-[rgba(20,20,23,0.06)] lg:block">
        <span ref={progress} className="block h-full w-full origin-top scale-y-0 bg-purple-500" />
      </div>

      {/* Hero */}
      <section className="on-dark relative z-10 bg-ink pb-0 text-white">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,color-mix(in_srgb,var(--color-plum-700)_20%,var(--color-lavender-300)_10%),transparent_34%),linear-gradient(155deg,var(--color-plum-900)_0%,var(--color-card-dark)_58%,var(--color-plum-900)_100%)]" />
        <div aria-hidden className="absolute inset-0 grid-lines-dark opacity-40 [mask-image:linear-gradient(180deg,black,transparent_90%)]" />
        <div className="container-x relative pt-36 lg:pt-44">
          <div data-cs-fade data-intro>
            <TransitionLink href="/projects" className="inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white">
              <ArrowLeft aria-hidden className="size-4" /> All work
            </TransitionLink>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p data-cs-fade data-intro className="label mb-6 text-lavender-300">
                {project.category}
              </p>
              <MaskHeading as="h1" lines={[project.name]} trigger="load" delay={0.2} className="text-hero font-semibold" />
              <p data-cs-fade data-intro className="mt-6 max-w-xl text-lg text-white/65">
                {project.overview || project.type}
              </p>
            </div>
            <div data-cs-fade data-intro className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              {project.liveUrl ? (
                <LinkButton href={project.liveUrl} external variant="light">
                  Live Preview
                </LinkButton>
              ) : null}
              {project.github ? (
                <LinkButton href={project.github} external variant="ghost-dark">
                  GitHub
                </LinkButton>
              ) : null}
            </div>
          </div>
          {project.stack?.length ? (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Technology">
              {project.stack.map((t) => (
                <li key={t} data-cs-tag className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-white/80">
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
          <div data-cs-hero-media className="relative mt-16 translate-y-24 lg:mt-20">
            <BrowserFrame url={project.liveUrl ? hostname(project.liveUrl) : undefined} tone="dark">
              <div className="aspect-[16/10] overflow-hidden">
                <ProjectPicture
                  image={project.images.desktop}
                  alt={project.category === "Desktop App" ? `${project.name} desktop app, main screen` : `${project.name} homepage, desktop view`}
                  priority
                  sizes="(min-width: 1360px) 1280px, 100vw"
                  className="h-full w-full object-cover object-top"
                  data-project-img=""
                />
              </div>
            </BrowserFrame>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="relative bg-offwhite pt-40 pb-24 lg:pt-52 lg:pb-36">
        <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="rounded-[28px] border border-[rgba(20,20,23,0.08)] bg-white p-7 lg:sticky lg:top-28">
              <h2 className="label text-muted-dark">Project details</h2>
              <dl className="mt-6 divide-y divide-[rgba(20,20,23,0.08)]">
                {meta.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-6 py-3.5">
                    <dt className="text-sm text-muted-dark">{k}</dt>
                    <dd className="text-right font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              {project.stack?.length ? (
                <div className="mt-6">
                  <p className="text-sm text-muted-dark">Technology</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {project.stack.map((t) => (
                      <li key={t} className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-plum-900">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </aside>

          <div className="lg:col-span-7 lg:col-start-6">
            <Block id="overview" title="Overview">
              <p>
                {project.overview ||
                  `${project.name} is a ${project.type.toLowerCase()}.${project.liveUrl ? ` The site is live at ${hostname(project.liveUrl)} — the screens below are captured from the deployed build.` : ""}`}
              </p>
            </Block>
            {project.problem ? <Block id="problem" title="Problem"><p>{project.problem}</p></Block> : null}
            {project.objectives?.length ? <Block id="objectives" title="Objectives"><List items={project.objectives} /></Block> : null}
            {project.role ? <Block id="role" title="My role"><p>{project.role}</p></Block> : null}
            {project.stack?.length ? <Block id="stack" title="Technology stack"><List items={project.stack} /></Block> : null}
            {project.approach ? <Block id="approach" title="Architecture / approach"><p>{project.approach}</p></Block> : null}
            {project.features?.length ? <Block id="features" title="Key features"><List items={project.features} /></Block> : null}
            {project.challenges ? <Block id="challenges" title="Development challenges"><p>{project.challenges}</p></Block> : null}
            {project.solution ? <Block id="solution" title="Solution"><p>{project.solution}</p></Block> : null}
            {project.outcome ? <Block id="outcome" title="Outcome"><p>{project.outcome}</p></Block> : null}

            {/* Photo-only projects (no live site) are covered by the hero and the gallery below. */}
            {project.liveUrl || project.images.mobile || !project.gallery.length ? (
            <section aria-labelledby="screens-h" className="border-t border-[rgba(20,20,23,0.1)] py-12">
              <h2 id="screens-h" data-reveal className="label text-plum-700">
                {project.images.mobile ? "UI screens & responsive views" : "UI screens"}
              </h2>
              <div className={`mt-8 grid items-end gap-6 ${project.images.mobile ? "sm:grid-cols-[1fr_200px]" : ""}`}>
                <figure data-reveal>
                  <div data-parallax="18">
                    <BrowserFrame url={project.liveUrl ? hostname(project.liveUrl) : undefined}>
                      <div className="aspect-[16/10] overflow-hidden">
                        <ProjectPicture image={project.images.desktop} alt={`${project.name}, desktop layout`} className="h-full w-full object-cover object-top" />
                      </div>
                    </BrowserFrame>
                  </div>
                  <figcaption className="mt-3 text-sm text-muted-dark">Desktop view</figcaption>
                </figure>
                {project.images.mobile ? (
                  <figure data-reveal className="mx-auto w-[200px]">
                    <div data-parallax="36">
                      <PhoneFrame>
                        <div className="aspect-[390/844] overflow-hidden">
                          <ProjectPicture image={project.images.mobile} alt={`${project.name}, mobile layout`} sizes="200px" className="h-full w-full object-cover object-top" />
                        </div>
                      </PhoneFrame>
                    </div>
                    <figcaption className="mt-3 text-center text-sm text-muted-dark">Mobile view</figcaption>
                  </figure>
                ) : null}
              </div>
            </section>
            ) : null}
          </div>
        </div>

        {project.gallery.length ? (
          <section aria-labelledby="gallery-h" className="container-x mt-10 border-t border-[rgba(20,20,23,0.1)] pt-12 lg:mt-16">
            <div data-reveal className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="gallery-h" className="label text-plum-700">
                Gallery
              </h2>
              <p className="text-sm text-muted-dark">
                {project.gallery.length} image{project.gallery.length === 1 ? "" : "s"} · tap to open full size
              </p>
            </div>
            <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
              {project.gallery.map((g, i) => {
                const alt = g.caption || `${project.name}, ${g.kind === "screen" ? "screen" : "photo"} ${i + 1}`;
                const picture = (
                  <ProjectPicture
                    image={g}
                    alt={alt}
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                    className="h-auto w-full transition-transform duration-500 ease-[var(--ease-premium)] group-hover:scale-[1.03]"
                  />
                );
                return (
                  <figure key={g.src} data-reveal className="mb-5 break-inside-avoid">
                    <a href={`${g.src}.webp`} target="_blank" rel="noopener noreferrer" aria-label={`Open ${alt} full size`} className="group block">
                      {g.kind === "screen" ? (
                        <BrowserFrame url={project.liveUrl ? hostname(project.liveUrl) : undefined}>
                          <div className="overflow-hidden">{picture}</div>
                        </BrowserFrame>
                      ) : (
                        <div className="overflow-hidden rounded-[22px] border border-[rgba(20,20,23,0.1)] bg-ink shadow-[0_30px_60px_-44px_rgba(20,20,23,0.6)]">{picture}</div>
                      )}
                    </a>
                    {g.caption ? <figcaption className="mt-2.5 text-sm text-muted-dark">{g.caption}</figcaption> : null}
                  </figure>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>

      {/* Next project */}
      <TransitionLink
        href={`/projects/${next.slug}`}
        data-cursor="VIEW"
        className="on-dark group relative block overflow-hidden bg-ink text-white"
      >
        <div aria-hidden className="absolute inset-0 opacity-30 transition-opacity duration-500 group-hover:opacity-45">
          <ProjectPicture image={next.images.desktop} alt="" sizes="100vw" className="h-full w-full object-cover object-top blur-[2px] grayscale" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-plum-900)_20%,color-mix(in_srgb,var(--color-plum-900)_76%,transparent))]" />
        </div>
        <div className="container-x relative flex flex-col gap-6 py-24 sm:flex-row sm:items-end sm:justify-between lg:py-32">
          <div>
            <p className="label text-lavender-300">Next project</p>
            <p className="mt-5 text-[clamp(2.4rem,6vw,5.5rem)] leading-none font-semibold tracking-[-0.045em]">{next.name}</p>
            <p className="mt-3 text-white/60">{next.type}</p>
          </div>
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:translate-x-1.5">
            <ArrowRight aria-hidden className="size-6" />
          </span>
        </div>
      </TransitionLink>
    </div>
  );
}
