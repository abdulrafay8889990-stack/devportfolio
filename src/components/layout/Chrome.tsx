"use client";

import { useEffect, useRef } from "react";
import { ARMark } from "@/components/ui/ARMark";
import { gsap } from "@/lib/motion/gsap";
import { useScrollProgress } from "@/lib/motion/hooks";

/** When the loader starts fading out; the hero intro is timed against it. */
export const LOADER_HOLD_MS = 3750;

const NAME = "Abdul Rafay";
const DOTS = 8;
const RING_RADIUS = 34;

/**
 * First-load loader: the name rises in and waves, its letters break into dots that spin as a
 * ring, the ring collapses into the AR mark, and the mark zooms through to reveal the site.
 * It is server-rendered so there is no flash, and hidden by CSS on repeat visits
 * (html.ar-skip-loader, set by an inline script) and for reduced motion. ≈ 4s on screen.
 */
export function InitialLoader() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      sessionStorage.setItem("ar-loaded", "1");
    } catch {}
    const el = ref.current;
    if (!el) return;
    // Later client-side visits to the home page skip the loader offset.
    const done = () => document.documentElement.classList.add("ar-skip-loader");
    if (getComputedStyle(el).display === "none") return done();

    const ctx = gsap.context(() => {
      const letters = gsap.utils.toArray<HTMLElement>("[data-loader-letter]", el);
      const dots = gsap.utils.toArray<HTMLElement>("[data-loader-dot]", el);
      const stage = el.querySelector<HTMLElement>("[data-loader-stage]")!.getBoundingClientRect();
      const cx = stage.left + stage.width / 2;
      const cy = stage.top + stage.height / 2;
      // Each dot starts on a letter of the name, then settles on the ring.
      const visible = letters.filter((l) => l.textContent?.trim());
      const start = dots.map((_, i) => {
        const r = visible[Math.round((i * (visible.length - 1)) / (DOTS - 1))].getBoundingClientRect();
        return { x: r.left + r.width / 2 - cx, y: r.top + r.height / 2 - cy };
      });
      const ring = dots.map((_, i) => {
        const a = (i / DOTS) * Math.PI * 2 - Math.PI / 2;
        return { x: Math.cos(a) * RING_RADIUS, y: Math.sin(a) * RING_RADIUS };
      });

      gsap
        .timeline({ defaults: { ease: "power3.out" }, onComplete: done })
        // 1. The name rises in, then waves letter by letter.
        .fromTo(letters, { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, stagger: 0.03 }, 0)
        .to(letters, { y: (i) => (i % 2 ? -7 : 7), duration: 0.16, stagger: 0.025, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.85)
        // 2. Letters break into dots that gather into a spinning ring.
        .set(dots, { x: (i) => start[i].x, y: (i) => start[i].y, scale: 0, autoAlpha: 1 }, 1.55)
        .to(letters, { scale: 0, autoAlpha: 0, duration: 0.3, stagger: 0.02, ease: "power2.in" }, 1.55)
        .to(dots, { scale: 1, duration: 0.25, stagger: 0.02 }, 1.55)
        .to(dots, { x: (i) => ring[i].x, y: (i) => ring[i].y, duration: 0.5, stagger: 0.02, ease: "power3.inOut" }, 1.75)
        .to("[data-loader-ring]", { rotate: 360, duration: 0.8, ease: "power1.inOut" }, 2.25)
        // 3. The ring collapses into the AR mark.
        .to(dots, { x: 0, y: 0, scale: 0.4, autoAlpha: 0, duration: 0.3, ease: "power3.in" }, 2.85)
        .fromTo("[data-loader-mark]", { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: "back.out(1.8)" }, 3.0)
        // 4. The mark zooms through the screen and the site appears.
        .to("[data-loader-mark]", { scale: 36, duration: 0.7, ease: "power3.in" }, 3.45)
        .to(el, { autoAlpha: 0, duration: 0.4, ease: "power1.out" }, LOADER_HOLD_MS / 1000);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div id="ar-loader" ref={ref} aria-hidden className="fixed inset-0 z-[90] grid place-items-center overflow-hidden bg-ink text-white">
      <div data-loader-stage className="relative grid place-items-center">
        <p className="flex overflow-hidden py-3 text-[clamp(2.2rem,7vw,4rem)] leading-none font-semibold tracking-[-0.045em]">
          {[...NAME].map((ch, i) => (
            <span key={i} data-loader-letter className="inline-block opacity-0">
              {ch === " " ? " " : ch}
            </span>
          ))}
        </p>
        <span data-loader-ring className="absolute top-1/2 left-1/2 size-0">
          {Array.from({ length: DOTS }, (_, i) => (
            <span key={i} data-loader-dot className="absolute -top-1.5 -left-1.5 size-3 rounded-full bg-white opacity-0" />
          ))}
        </span>
        <span data-loader-mark className="absolute inset-0 grid place-items-center opacity-0">
          <ARMark title="" className="h-14 w-auto" />
        </span>
      </div>
    </div>
  );
}

/** Thin vertical reading-progress line on the right edge (desktop only). */
export function ScrollProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  useScrollProgress((p) => {
    if (bar.current) bar.current.style.transform = `scaleY(${p})`;
  });
  return (
    <div aria-hidden className="pointer-events-none fixed top-0 right-0 z-40 hidden h-full w-[2px] bg-white/[0.04] lg:block">
      <span ref={bar} className="block h-full w-full origin-top scale-y-0 bg-purple-500" />
    </div>
  );
}

/** Horizontal purple sweep used by route transitions. */
export function RouteSweep() {
  return (
    <span
      id="route-sweep"
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[75] h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-plum-700 via-purple-500 to-lavender-300"
    />
  );
}
