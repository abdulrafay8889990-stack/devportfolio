"use client";

import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { marqueeSkills } from "@/lib/content-utils";
import { brandHex, TechMark } from "@/components/ui/Icons";
import { gsap, MQ, ScrollTrigger } from "@/lib/motion/gsap";
import { isLite, useGsapContext } from "@/lib/motion/hooks";

/**
 * Monochrome technology strip. Drifts slowly, speeds up with scroll velocity and follows the
 * scroll direction; pauses on hover. Becomes a static grid for reduced motion.
 */
export function TechMarquee() {
  const items = marqueeSkills(useContent().skills.groups);
  const root = useRef<HTMLElement>(null);

  useGsapContext(
    root,
    ({ motion }) => {
      const track = root.current?.querySelector<HTMLElement>("[data-marquee]");
      if (!motion || !track) return;
      const loop = gsap.to(track, { xPercent: -50, duration: 60, ease: "none", repeat: -1 });
      // Touch devices / slow devices: plain constant drift. The scroll-velocity boost below starts two
      // tweens on every scroll update, which is wasted work on a phone.
      if (isLite() || !window.matchMedia(MQ.finePointer).matches) return;
      let direction = 1;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          direction = self.direction;
          const boost = gsap.utils.clamp(1, 7, 1 + Math.abs(self.getVelocity()) / 350);
          gsap.to(loop, { timeScale: boost * direction, duration: 0.25, overwrite: true });
          gsap.to(loop, { timeScale: direction, duration: 1.2, delay: 0.25, ease: "power2.out" });
        },
      });
      const pause = () => gsap.to(loop, { timeScale: 0, duration: 0.5, overwrite: true });
      const resume = () => gsap.to(loop, { timeScale: direction, duration: 0.5, overwrite: true });
      track.addEventListener("pointerenter", pause);
      track.addEventListener("pointerleave", resume);
      return () => {
        st.kill();
        track.removeEventListener("pointerenter", pause);
        track.removeEventListener("pointerleave", resume);
      };
    },
    [items.length],
  );

  return (
    <section ref={root} aria-label="Technologies" className="relative z-10 border-y border-[rgba(20,20,23,0.08)] bg-white py-10">
      <h2 className="sr-only">Technologies I work with</h2>
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] motion-reduce:hidden">
        <ul data-marquee className="flex w-max gap-3 pr-3">
          {[...items, ...items].map((s, i) => (
            <li
              key={`${s.name}-${i}`}
              aria-hidden={i >= items.length}
              className="group/chip flex shrink-0 items-center gap-3 rounded-full border border-[rgba(20,20,23,0.08)] bg-offwhite px-5 py-3 text-muted-dark transition-colors duration-300 hover:bg-white"
              style={brandHex(s) ? { ["--brand" as string]: brandHex(s) } : undefined}
            >
              <span className="transition-colors duration-300 group-hover/chip:text-[var(--brand,var(--color-plum-700))]">
                <TechMark skill={s} className="size-[18px]" />
              </span>
              <span className="text-[15px] font-medium text-ink">{s.name}</span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="container-x hidden flex-wrap justify-center gap-2.5 motion-reduce:flex">
        {items.map((s) => (
          <li key={s.name} className="flex items-center gap-2.5 rounded-full border border-[rgba(20,20,23,0.08)] bg-offwhite px-4 py-2 text-ink">
            <TechMark skill={s} className="size-4" />
            <span className="text-sm font-medium">{s.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
