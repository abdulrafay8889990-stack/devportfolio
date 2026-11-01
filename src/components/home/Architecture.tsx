"use client";

import { Database, Monitor, Plug, Server, type LucideIcon } from "lucide-react";
import { Fragment, useRef } from "react";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext, useReveal } from "@/lib/motion/hooks";

const layers: { name: string; tech: string[]; icon: LucideIcon; note?: string }[] = [
  { name: "Frontend", tech: ["React", "AngularJS", "TypeScript", "Tailwind CSS"], icon: Monitor, note: "HTTP · JSON" },
  { name: "REST API", tech: ["Express.js", "ASP.NET", "API Integration"], icon: Plug, note: "Business logic" },
  { name: "Backend", tech: ["Node.js", ".NET Framework", "PHP"], icon: Server, note: "Queries" },
  { name: "Database", tech: ["MongoDB", "MySQL", "Firebase"], icon: Database },
];

/** "Frontend polish. Backend reliability." — the stack drawn as a connected system. */
export function Architecture() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGsapContext(root, ({ motion }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion) return;
    const nodes = q("[data-arch-node]");
    const links = q("[data-arch-link]");
    const tl = gsap.timeline({ scrollTrigger: { trigger: q("[data-arch]")[0], start: "top 72%", once: true } });
    nodes.forEach((n, i) => {
      tl.fromTo(n, { autoAlpha: 0, y: 18, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 }, i * 0.32);
      if (links[i]) tl.fromTo(links[i], { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.45, ease: "power2.inOut" }, i * 0.32 + 0.35);
    });
    tl.fromTo(q("[data-arch-pulse]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    // Ambient data pulse travelling down each connector
    q("[data-arch-pulse]").forEach((p, i) => {
      gsap.fromTo(p, { y: -6 }, { y: 46, duration: 1.6, repeat: -1, ease: "power1.inOut", delay: i * 0.4 });
    });
  });

  return (
    <section ref={root} aria-labelledby="arch-title" className="relative z-10 overflow-hidden bg-white py-20 lg:py-28">
      <div aria-hidden className="absolute inset-0 grid-lines-light [mask-image:radial-gradient(ellipse_at_70%_50%,black,transparent_70%)]" />
      <div className="container-x relative grid grid-cols-1 gap-16 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <div className="mb-6">
            <Eyebrow>Architecture</Eyebrow>
          </div>
          <MaskHeading id="arch-title" lines={["Frontend polish.", <span key="b" className="text-plum-700">Backend reliability.</span>]} className="text-display font-semibold text-ink" />
          <p data-reveal className="mt-8 max-w-lg text-lg leading-relaxed text-muted-dark">
            Most of the products I work on follow the same shape: a responsive interface talking to a REST API, backed
            by server logic and a database. I work on every layer of it.
          </p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <ol data-arch className="relative mx-auto max-w-[460px]" aria-label="Application architecture from frontend to database">
            {layers.map((l, i) => {
              const Icon = l.icon;
              return (
                <Fragment key={l.name}>
                  <li
                    data-arch-node
                    className={`relative flex items-center gap-4 rounded-[22px] border p-4 pr-5 shadow-[0_24px_50px_-36px_rgba(20,20,23,0.5)] ${
                      i === 0 ? "border-plum-700/20 bg-gradient-primary text-white" : "border-[rgba(20,20,23,0.1)] bg-white text-ink"
                    }`}
                  >
                    <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${i === 0 ? "bg-white/15" : "bg-mist text-plum-700"}`}>
                      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold tracking-[-0.01em]">{l.name}</p>
                      <p className={`mt-0.5 truncate text-sm ${i === 0 ? "text-white/75" : "text-muted-dark"}`}>{l.tech.join(" · ")}</p>
                    </div>
                    <span className={`ml-auto font-mono text-[11px] ${i === 0 ? "text-white/60" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
                  </li>
                  {i < layers.length - 1 ? (
                    <li aria-hidden className="relative flex h-14 items-center pl-10">
                      <svg width="2" height="56" viewBox="0 0 2 56" className="absolute top-0 left-[39px]">
                        <line x1="1" y1="0" x2="1" y2="56" className="stroke-haze" strokeWidth="2" />
                        <line data-arch-link x1="1" y1="0" x2="1" y2="56" className="stroke-plum-700" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                      <span data-arch-pulse className="absolute top-0 left-[36px] size-2 rounded-full bg-purple-500 opacity-0 shadow-[0_0_12px_color-mix(in_srgb,var(--color-plum-700)_90%,transparent)]" />
                      {l.note ? <span className="label ml-6 text-[10px] text-muted">{l.note}</span> : null}
                    </li>
                  ) : null}
                </Fragment>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
