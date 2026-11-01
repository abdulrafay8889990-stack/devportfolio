"use client";

import { useRef, type ReactNode } from "react";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

/** Dark editorial hero shared by every inner page. */
export function PageHero({
  eyebrow,
  lines,
  intro,
  children,
  aside,
}: {
  eyebrow: string;
  lines: ReactNode[];
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useGsapContext(root, ({ motion, desktop }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion) return;
    gsap.fromTo(q("[data-ph-fade]"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, delay: 0.45 });
    gsap.fromTo(q("[data-ph-glow]"), { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 1.6 });
    if (desktop) {
      gsap.to(q("[data-ph-inner]"), {
        y: -50,
        autoAlpha: 0.4,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    }
  });

  return (
    <section ref={root} className="page-hero-dark on-dark relative overflow-hidden bg-ink text-white">
      <div aria-hidden className="absolute inset-0 bg-gradient-hero" />
      <div aria-hidden className="absolute inset-0 grid-lines-dark [mask-image:radial-gradient(ellipse_at_70%_30%,black_10%,transparent_70%)]" />
      <div
        data-ph-glow
        aria-hidden
        className="absolute -top-[20%] right-[-10%] h-[80vh] w-[80vh] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-lavender-300)_13%,transparent),transparent_65%)]"
      />
      <div data-ph-inner className="container-x relative pt-40 pb-20 lg:pt-52 lg:pb-28">
        <div data-ph-fade data-intro className="mb-8">
          <Eyebrow tone="dark">{eyebrow}</Eyebrow>
        </div>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <MaskHeading as="h1" lines={lines} trigger="load" delay={0.15} className="text-hero font-semibold text-white" />
          </div>
          {intro ? (
            <div data-ph-fade data-intro className="text-lg leading-relaxed text-white/65 lg:col-span-4">
              {intro}
            </div>
          ) : null}
        </div>
        {aside ? <div data-ph-fade data-intro className="mt-12">{aside}</div> : null}
      </div>
      {children}
    </section>
  );
}
