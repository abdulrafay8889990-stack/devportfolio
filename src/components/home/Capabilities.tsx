"use client";

import dynamic from "next/dynamic";
import { Blocks, Database, Layers, LayoutTemplate, Monitor, Plug, Server, ShoppingBag, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CapabilityKind } from "@/components/three/CapabilityObjects";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollBand } from "@/components/ui/ScrollBand";
import { useMediaQuery, useReducedMotion, useReveal } from "@/lib/motion/hooks";

const CapabilityView = dynamic(() => import("@/components/three/CapabilityObjects").then((m) => m.CapabilityView), { ssr: false });
const CapabilityCanvas = dynamic(() => import("@/components/three/CapabilityObjects").then((m) => m.CapabilityCanvas), { ssr: false });

type Surface = { bg: string; dark: boolean };
const surfaces: Surface[] = [
  { bg: "bg-white", dark: false },
  { bg: "bg-[#18131d]", dark: true },
  { bg: "bg-mist", dark: false },
  { bg: "bg-plum-700", dark: true },
  { bg: "bg-haze", dark: false },
  { bg: "bg-[radial-gradient(120%_100%_at_0%_0%,#3f2b60,#18131d)]", dark: true },
  { bg: "bg-lavender-300", dark: false },
  { bg: "bg-white", dark: false },
];

const capabilities: { kind: CapabilityKind; title: string; body: string; icon: LucideIcon }[] = [
  { kind: "frontend", title: "Frontend Development", body: "Component-driven interfaces in React, AngularJS and TypeScript.", icon: Layers },
  { kind: "backend", title: "Backend Development", body: "Server logic with Node.js, Express, PHP and ASP.NET.", icon: Server },
  { kind: "fullstack", title: "Full-Stack Applications", body: "End-to-end products where the UI, API and data layer fit together.", icon: Blocks },
  { kind: "api", title: "REST API Development", body: "Designing, building and integrating REST APIs.", icon: Plug },
  { kind: "database", title: "Database Integration", body: "MongoDB, MySQL, SQL and Firebase behind the business logic.", icon: Database },
  { kind: "commerce", title: "E-Commerce Development", body: "Shopify builds and responsive storefront experiences.", icon: ShoppingBag },
  { kind: "cms", title: "CMS Development", body: "WordPress and Shopify customisation for content-led sites.", icon: LayoutTemplate },
  { kind: "responsive", title: "Responsive UI Engineering", body: "Layouts that hold up across devices and browsers.", icon: Monitor },
];

function CapabilityCard({ c, s, index, use3D, reduce }: { c: (typeof capabilities)[number]; s: Surface; index: number; use3D: boolean; reduce: boolean }) {
  const hovered = useRef(false);
  const Icon = c.icon;
  return (
    <li
      data-reveal
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      className={`group relative flex min-h-[340px] flex-col overflow-hidden rounded-[28px] border p-6 transition-[translate,box-shadow,border-color] duration-300 ease-[var(--ease-premium)] hover:-translate-y-[5px] sm:p-7 ${s.bg} ${
        s.dark
          ? "on-dark border-white/10 text-white hover:border-white/25 hover:shadow-[0_30px_60px_-30px_rgba(86,40,104,0.8)]"
          : "border-[rgba(42,17,57,0.08)] text-ink hover:border-[rgba(42,17,57,0.2)] hover:shadow-[0_30px_60px_-35px_rgba(42,17,57,0.45)]"
      }`}
    >
      <div className="relative -mx-2 h-40">
        {use3D ? (
          <CapabilityView kind={c.kind} onDark={s.dark} hovered={hovered} reduce={reduce} className="absolute inset-0" />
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

  const use3D = wide && near;

  return (
    <section ref={root} id="capabilities" aria-labelledby="cap-title" className="relative z-10 overflow-hidden bg-white pb-24 lg:pb-36">
      <ScrollBand text="Capabilities" reverse className="pt-16 lg:pt-24" />
      <div className="container-x -mt-10 lg:-mt-20">
        <SectionHeading
          id="cap-title"
          eyebrow="Capabilities"
          lines={["What I build,", "end to end."]}
          align="split"
          intro="From the interface people touch to the database it reads from — the areas I work across every day."
        />
        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-5">
          {capabilities.map((c, i) => (
            <CapabilityCard key={c.kind} c={c} s={surfaces[i]} index={i} use3D={use3D} reduce={reduce} />
          ))}
        </ul>
      </div>
      {use3D ? <CapabilityCanvas eventSource={root} /> : null}
    </section>
  );
}
