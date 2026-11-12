"use client";

import dynamic from "next/dynamic";
import { Blocks, Rocket, Sparkles, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useContent } from "@/components/ContentProvider";
import type { CapabilityKind } from "@/components/three/CapabilityObjects";
import type { Skill } from "@/lib/schema";
import { TechMark } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Marquee } from "@/components/ui/Marquee";
import { ScrollBand } from "@/components/ui/ScrollBand";
import { isLite, useMediaQuery, useReducedMotion, useReveal } from "@/lib/motion/hooks";

const CapabilityView = dynamic(() => import("@/components/three/CapabilityObjects").then((m) => m.CapabilityView), { ssr: false });
const CapabilityCanvas = dynamic(() => import("@/components/three/CapabilityObjects").then((m) => m.CapabilityCanvas), { ssr: false });

type Surface = { bg: string; dark: boolean };
const surfaces: Surface[] = [
  { bg: "bg-white", dark: false },
  { bg: "bg-mist", dark: false },
  { bg: "bg-haze", dark: false },
];

const capabilities: { kind: CapabilityKind; title: string; body: string; icon: LucideIcon }[] = [
  {
    kind: "fullstack",
    title: "Full-Stack MERN Development",
    body: "Building high-performance, scalable, and secure web applications using modern frontend and backend technologies.",
    icon: Blocks,
  },
  {
    kind: "ai",
    title: "AI-Powered Solutions",
    body: "Developing intelligent AI-powered applications, custom AI agents, and business workflow automation using the OpenAI API.",
    icon: Sparkles,
  },
  {
    kind: "cms",
    title: "SaaS & MVP Development",
    body: "Turning business ideas into functional SaaS products and MVPs, with a focus on rapid development and delivery.",
    icon: Rocket,
  },
];

const specialities = ["Frontend", "Backend", "REST APIs", "Databases", "E-Commerce", "CMS", "Responsive UI"];

/** One hosting provider tile — used by the marquee rows and the reduced-motion grid. */
function HostChip({ skill }: { skill: Skill }) {
  return (
    <span className="group/host flex min-w-[180px] items-center gap-3 rounded-[20px] border border-[rgba(20,20,23,0.1)] bg-offwhite px-4 py-3.5 text-ink transition-colors duration-300 hover:border-plum-700/45 hover:bg-white sm:min-w-[210px]">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-ink shadow-[0_1px_0_rgba(20,20,23,0.06)] transition-transform duration-300 group-hover/host:rotate-6">
        <TechMark skill={skill} className="size-[18px]" />
      </span>
      <span className="text-[15px] leading-tight font-semibold tracking-[-0.01em] whitespace-nowrap">{skill.name}</span>
    </span>
  );
}

/** `?capture-3d` forces the live scene so scripts/capture-capability-art.mjs can photograph it. */
function useCaptureMode() {
  const [capture, setCapture] = useState(false);
  useEffect(() => setCapture(new URLSearchParams(window.location.search).has("capture-3d")), []);
  return capture;
}

function CapabilityCard({
  c,
  s,
  index,
  use3D,
  snapshot,
  reduce,
}: {
  c: (typeof capabilities)[number];
  s: Surface;
  index: number;
  use3D: boolean;
  snapshot: boolean;
  reduce: boolean;
}) {
  const hovered = useRef(false);
  const Icon = c.icon;
  return (
    <li
      data-reveal
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      className={`group relative flex min-h-[340px] flex-col overflow-hidden rounded-[28px] border p-6 transition-[translate,box-shadow,border-color] duration-300 ease-[var(--ease-premium)] hover:-translate-y-[5px] sm:p-7 ${s.bg} ${
        s.dark
          ? "on-dark border-white/10 text-white hover:border-white/25 hover:shadow-[0_30px_60px_-30px_color-mix(in_srgb,var(--color-plum-700)_80%,transparent)]"
          : "border-[rgba(20,20,23,0.1)] text-ink hover:border-plum-700/45 hover:shadow-[0_30px_60px_-35px_rgba(20,20,23,0.4)]"
      }`}
    >
      <div className="relative -mx-2 h-40" data-cap-art={c.kind}>
        {use3D ? (
          <CapabilityView kind={c.kind} onDark={s.dark} hovered={hovered} reduce={reduce} className="absolute inset-0" />
        ) : snapshot ? (
          // The same 3D object, pre-rendered (scripts/capture-capability-art.mjs). Phones can't hover, so
          // the live scene would never move there anyway — the image looks identical and costs nothing.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/images/capabilities/${c.kind}.webp`}
            alt=""
            width={744}
            height={322}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-contain transition-transform duration-500 ease-[var(--ease-premium)] group-hover:-rotate-2 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid h-full place-items-center">
            <span
              className={`grid size-20 place-items-center rounded-[22px] transition-transform duration-300 group-hover:rotate-6 ${
                s.dark ? "bg-white/10 text-lavender-300" : "bg-gradient-primary text-white"
              }`}
            >
              <Icon aria-hidden className="size-8" strokeWidth={1.5} />
            </span>
          </div>
        )}
      </div>
      <p className={`mt-auto font-mono text-xs ${s.dark ? "text-white/50" : "text-ink/60"}`}>{String(index + 1).padStart(2, "0")}</p>
      <h3 className="mt-3 text-[22px] leading-tight font-semibold tracking-[-0.02em]">{c.title}</h3>
      <p className={`mt-2 text-[15px] leading-relaxed ${s.dark ? "text-white/70" : "text-ink/75"}`}>{c.body}</p>
    </li>
  );
}

export function Capabilities() {
  const hosting = useContent().skills.groups.find((g) => g.id === "deployment");
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const [near, setNear] = useState(false);
  useReveal(root);

  // Mount the shared WebGL canvas only while the section is near the viewport.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "300px 0px" });
    io.observe(el);
    const leave = () => setNear(false);
    window.addEventListener("route-out", leave);
    return () => {
      io.disconnect();
      window.removeEventListener("route-out", leave);
    };
  }, []);

  const lite = isLite();
  // Live WebGL (one shared canvas, hover tilt) only on tablets/desktops with a real GPU. Phones and
  // software-rendered devices show the pre-rendered snapshots of the same objects: no WebGL contexts or
  // shader compiles while scrolling, which is what made low-end phones stutter here.
  const use3D = near && wide && !lite;
  const capture = useCaptureMode();

  return (
    <section ref={root} id="capabilities" aria-labelledby="cap-title" className="relative z-10 overflow-hidden bg-white pb-20 lg:pb-28">
      <ScrollBand text="Services" reverse className="pt-16 lg:pt-24" />
      <div className="container-x -mt-10 lg:-mt-20">
        <SectionHeading
          id="cap-title"
          eyebrow="Services"
          lines={["What I Do"]}
          align="split"
          intro="Web products, AI features and SaaS builds — designed, developed and deployed end to end."
        />
        <ul className="mt-16 grid gap-4 md:grid-cols-3 lg:mt-20 lg:gap-5">
          {capabilities.map((c, i) => (
            <CapabilityCard key={c.kind} c={c} s={surfaces[i]} index={i} use3D={use3D || capture} snapshot={!capture} reduce={reduce} />
          ))}
        </ul>

        {hosting?.skills.length ? (
          <div className="mt-14 lg:mt-16">
            <p data-reveal className="label text-muted-dark">{hosting.title}</p>
            <div data-reveal className="-mx-4 mt-6 space-y-3 sm:-mx-6 lg:mx-0">
              <Marquee
                items={hosting.skills}
                itemKey={(s) => s.name}
                render={(s) => <HostChip skill={s} />}
                duration={34}
                label={hosting.title}
                fallback={
                  <ul className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-4 sm:px-6 lg:px-0" aria-label={hosting.title}>
                    {hosting.skills.map((s) => (
                      <li key={s.name}><HostChip skill={s} /></li>
                    ))}
                  </ul>
                }
              />
              <Marquee
                className="hidden sm:block"
                items={[...hosting.skills].reverse()}
                itemKey={(s) => s.name}
                render={(s) => <HostChip skill={s} />}
                duration={40}
                reverse
              />
            </div>
          </div>
        ) : null}

        <div data-reveal className="mt-10 border-t border-[rgba(20,20,23,0.1)] pt-8 lg:flex lg:items-center lg:gap-6">
          <span className="mb-4 block text-sm text-muted-dark lg:mb-0 lg:shrink-0">Also across</span>
          <Marquee
            className="-mx-4 sm:-mx-6 lg:mx-0 lg:min-w-0 lg:flex-1"
            items={specialities}
            itemKey={(t) => t}
            duration={30}
            reverse
            render={(t) => <span className="block rounded-full border border-purple-500/20 bg-mist px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-ink">{t}</span>}
            fallback={
              <div className="flex flex-wrap gap-2.5">
                {specialities.map((t) => (
                  <span key={t} className="rounded-full border border-purple-500/20 bg-mist px-3.5 py-1.5 text-sm font-medium text-ink">{t}</span>
                ))}
              </div>
            }
          />
        </div>
      </div>
      {use3D || capture ? <CapabilityCanvas eventSource={root} /> : null}
    </section>
  );
}
