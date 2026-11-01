"use client";

import { useRef } from "react";
import { LinkButton } from "@/components/ui/Button";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

const routes = [
  { label: "home", ok: true },
  { label: "about", ok: true },
  { label: "work", ok: true },
  { label: "contact", ok: true },
  { label: "unknown", ok: false },
];

// Geometry for the route tree (SVG units)
const ROOT = { x: 40, y: 30 };
const STEP = 52;
const nodeY = (i: number) => 30 + STEP * (i + 1);
const trunk = `M ${ROOT.x} ${ROOT.y} V ${nodeY(routes.length - 1)}`;
const TRACE = "color-mix(in srgb, var(--color-plum-700) 68%, var(--color-lavender-300))";

/** Animated route tree: a purple signal travels the tree and stops at the broken route. */
export function NotFoundScene() {
  const root = useRef<HTMLElement>(null);

  useGsapContext(root, ({ motion }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion) {
      gsap.set(q("[data-trace]"), { drawSVG: "100%" });
      gsap.set(q("[data-node]"), { autoAlpha: 1 });
      return;
    }
    const tl = gsap.timeline({ delay: 0.4 });
    tl.fromTo(q("[data-404]"), { autoAlpha: 0, scale: 0.94, filter: "blur(12px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 1.2 }, 0)
      .fromTo(q("[data-node]"), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, stagger: 0.08, duration: 0.5 }, 0.3)
      .fromTo(q("[data-trace-trunk]"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 2, ease: "none" }, 0.9);
    q("[data-trace-branch]").forEach((b, i) => {
      tl.fromTo(b, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25, ease: "power1.out" }, 0.9 + (2 * (i + 1)) / routes.length - 0.1);
      const tick = q(`[data-tick="${i}"]`);
      tl.fromTo(tick, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, ">-0.05");
    });
    tl.fromTo(q("[data-broken]"), { x: 0 }, { x: 4, duration: 0.06, repeat: 5, yoyo: true, ease: "none" }, ">").to(
      q("[data-broken-glow]"),
      { autoAlpha: 1, duration: 0.4 },
      "<",
    );
    // Disconnected node drifting gently
    gsap.to(q("[data-orphan]"), { y: -10, rotate: 6, duration: 4, yoyo: true, repeat: -1, ease: "sine.inOut" });
  });

  return (
    <section ref={root} className="on-dark relative flex min-h-[100svh] items-center overflow-hidden bg-ink text-white">
      <div aria-hidden className="absolute inset-0 bg-gradient-hero" />
      <div aria-hidden className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_50%_50%,black_10%,transparent_70%)]" />
      <div className="container-x relative grid grid-cols-1 items-center gap-16 pt-32 pb-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p data-404 className="text-gradient text-[clamp(7rem,20vw,16rem)] leading-[0.85] font-semibold tracking-[-0.07em]">404</p>
          <MaskHeading as="h1" trigger="load" delay={0.5} lines={["Looks like this route", "was never deployed."]} className="mt-6 text-[clamp(2rem,4vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.04em]" />
          <p className="mt-6 max-w-md text-lg text-white/60">The page you requested isn’t part of this build. The routes that are live are one click away.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <LinkButton href="/" variant="light" size="lg">
              Back Home
            </LinkButton>
            <LinkButton href="/projects" variant="ghost-dark" size="lg" icon="none">
              View Work
            </LinkButton>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <div className="glass-dark relative rounded-[28px] p-6 font-mono text-sm sm:p-8">
            <p className="mb-4 text-xs text-white/40">~/routes</p>
            <svg viewBox={`0 0 260 ${nodeY(routes.length - 1) + 30}`} className="w-full" role="img" aria-label="Route tree: home, about, work and contact resolve; the unknown route does not.">
              <path d={trunk} stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" fill="none" />
              <path data-trace data-trace-trunk d={trunk} strokeWidth="2" fill="none" strokeLinecap="round" style={{ stroke: TRACE }} />
              <circle cx={ROOT.x} cy={ROOT.y} r="5" className="fill-lavender-300" />
              <text x={ROOT.x + 14} y={ROOT.y + 4} className="fill-white/80 text-[13px]">/</text>
              {routes.map((r, i) => {
                const y = nodeY(i);
                const branch = `M ${ROOT.x} ${y} H ${ROOT.x + 34}`;
                return (
                  <g key={r.label} data-node>
                    <path d={branch} stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" fill="none" />
                    <path data-trace data-trace-branch d={branch} strokeWidth="2" fill="none" style={{ stroke: r.ok ? TRACE : "#d65a85" }} />
                    <g data-broken={!r.ok ? "" : undefined}>
                      {!r.ok ? <circle data-broken-glow cx={ROOT.x + 44} cy={y} r="14" className="fill-lavender-300/22" opacity="0" /> : null}
                      <circle cx={ROOT.x + 44} cy={y} r="6" fill={r.ok ? "#ffffff" : "transparent"} stroke={r.ok ? "none" : "#d65a85"} strokeWidth="2" strokeDasharray={r.ok ? undefined : "3 3"} />
                      <text x={ROOT.x + 62} y={y + 4} className={`text-[13px] ${r.ok ? "fill-white/85" : "fill-lavender-300"}`}>
                        {r.ok ? r.label : "this-route"}
                      </text>
                      <text data-tick={i} x={232} y={y + 4} className={`text-[14px] ${r.ok ? "fill-[#9fe0b5]" : "fill-lavender-300"}`} textAnchor="middle">
                        {r.ok ? "✓" : "✕"}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
          <div data-orphan aria-hidden className="absolute -right-4 -bottom-10 grid size-20 place-items-center rounded-[26px] border border-white/15 bg-gradient-to-br from-plum-700/70 to-violet-800/40 shadow-[0_30px_60px_-20px_color-mix(in_srgb,var(--color-plum-700)_48%,var(--color-lavender-300)_22%)] backdrop-blur-md sm:-right-8">
            <span className="size-3 rounded-full border-2 border-dashed border-lavender-300" />
          </div>
        </div>
      </div>
    </section>
  );
}
