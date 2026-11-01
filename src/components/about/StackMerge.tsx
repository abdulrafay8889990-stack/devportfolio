"use client";

import { useRef } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

const frontend = ["React.js", "AngularJS", "TypeScript", "Tailwind CSS", "GSAP"];
const backend = ["Node.js", "Express.js", "ASP.NET", "PHP", "MongoDB · MySQL"];

/**
 * FRONTEND (left) and BACKEND (right) travel toward a central purple line as you scroll;
 * when they meet, the line glows and "Full-Stack Development" resolves.
 */
export function StackMerge() {
  const root = useRef<HTMLElement>(null);

  useGsapContext(root, ({ desktop, reduce }) => {
    const q = gsap.utils.selector(root.current);
    if (reduce) {
      gsap.set(q("[data-merge-result]"), { autoAlpha: 1 });
      gsap.set(q("[data-merge-line]"), { scaleY: 1 });
      return;
    }
    const tl = gsap.timeline({
      scrollTrigger: desktop
        ? { trigger: q("[data-merge-stage]")[0], start: "center center", end: "+=100%", pin: true, scrub: 0.6 }
        : { trigger: q("[data-merge-stage]")[0], start: "top 75%", end: "bottom 50%", scrub: 0.6 },
      defaults: { ease: "none" },
    });
    tl.fromTo(q("[data-merge-line]"), { scaleY: 0 }, { scaleY: 1, duration: 0.3 }, 0)
      .fromTo(q("[data-merge-left] li"), { x: desktop ? -260 : -40, autoAlpha: 0.15 }, { x: 0, autoAlpha: 1, stagger: 0.04, duration: 0.5 }, 0.05)
      .fromTo(q("[data-merge-right] li"), { x: desktop ? 260 : 40, autoAlpha: 0.15 }, { x: 0, autoAlpha: 1, stagger: 0.04, duration: 0.5 }, 0.05)
      .fromTo(q("[data-merge-glow]"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.25 }, 0.6)
      .fromTo(q("[data-merge-result]"), { autoAlpha: 0, y: 24, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3 }, 0.7);
  });

  return (
    <section ref={root} aria-labelledby="merge-title" className="relative z-10 overflow-hidden bg-offwhite">
      <div data-merge-stage className="container-x flex min-h-[100svh] flex-col justify-center py-24">
        <h2 id="merge-title" className="sr-only">
          Frontend and backend, combined into full-stack development
        </h2>
        <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-10 lg:gap-16">
          <div data-merge-left className="text-right">
            <p className="label mb-6 text-plum-700">Frontend</p>
            <ul className="space-y-2 sm:space-y-3">
              {frontend.map((t) => (
                <li key={t} className="text-[clamp(1.05rem,2.6vw,2.4rem)] leading-tight font-semibold tracking-[-0.035em] text-ink">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative h-[52vh] w-px">
            <div className="absolute inset-0 bg-[rgba(20,20,23,0.1)]" />
            <div data-merge-line className="absolute inset-0 origin-center bg-gradient-to-b from-transparent via-purple-500 to-transparent" />
            <div
              data-merge-glow
              aria-hidden
              className="absolute top-1/2 left-1/2 h-[60%] w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,color-mix(in_srgb,var(--color-plum-700)_55%,transparent),transparent_70%)]"
            />
          </div>
          <div data-merge-right>
            <p className="label mb-6 text-plum-700">Backend</p>
            <ul className="space-y-2 sm:space-y-3">
              {backend.map((t) => (
                <li key={t} className="text-[clamp(1.05rem,2.6vw,2.4rem)] leading-tight font-semibold tracking-[-0.035em] text-ink">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div data-merge-result className="mt-14 text-center">
          <p className="inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3.5 text-[clamp(1.1rem,2vw,1.5rem)] font-semibold tracking-[-0.02em] text-white shadow-[0_20px_60px_-20px_color-mix(in_srgb,var(--color-plum-700)_90%,transparent)]">
            <span aria-hidden className="size-2 rounded-full bg-purple-500 shadow-[0_0_12px_color-mix(in_srgb,var(--color-plum-700)_68%,var(--color-lavender-300))]" />
            Full-Stack MERN &amp; AI Development
          </p>
        </div>
      </div>
    </section>
  );
}
