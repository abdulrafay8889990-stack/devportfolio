"use client";

import { useRef } from "react";
import { ARMark } from "@/components/ui/ARMark";
import { LinkButton } from "@/components/ui/Button";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { gsap } from "@/lib/motion/gsap";
import { isLite, useGsapContext } from "@/lib/motion/hooks";

/** Final CTA — scattered purple light gathers into the AR mark as the panel scrolls in. */
export function CTASection({
  title = ["Have an idea?", "Let’s build it."],
  body = "Available for freelance projects and full-time remote roles — full-stack web apps, AI-powered features, SaaS products and MVPs.",
}: {
  title?: string[];
  body?: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGsapContext(root, ({ motion, desktop }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion) {
      gsap.set(q("[data-cta-mark] path"), { drawSVG: "100%" });
      return;
    }
    // Desktop: the lights gather as you scroll (scrubbed). Phones / slow devices: the same sequence
    // plays once when the panel enters, so four 300px gradients aren't repainted on every scroll frame.
    const scrubbed = desktop && !isLite();
    const panel = q("[data-cta-panel]")[0];
    const tl = gsap.timeline({
      scrollTrigger: scrubbed ? { trigger: panel, start: "top 85%", end: "center 55%", scrub: 0.6 } : { trigger: panel, start: "top 75%", once: true },
      defaults: { ease: scrubbed ? "none" : "power2.out", duration: scrubbed ? 0.5 : 1.1 },
    });
    q("[data-cta-light]").forEach((l) => {
      tl.fromTo(l, { x: Number(l.dataset.x), y: Number(l.dataset.y), scale: 1.4, opacity: 0.25 }, { x: 0, y: 0, scale: 0.7, opacity: 0.95 }, 0);
    });
    tl.fromTo(q("[data-cta-mark] path"), { drawSVG: "0%" }, { drawSVG: "100%", stagger: 0.08 }, 0.2).fromTo(
      q("[data-cta-core]"),
      { scale: 0.6, opacity: 0 },
      { scale: 1, opacity: 1 },
      0.45,
    );
  });

  return (
    <section ref={root} aria-labelledby="cta-title" className="relative z-10 bg-white px-3 pt-6 pb-3 sm:px-4 sm:pb-4">
      <div
        data-cta-panel
        className="on-dark relative mx-auto max-w-[1440px] overflow-hidden rounded-[32px] bg-gradient-4 text-white lg:rounded-[48px]"
      >
        <div aria-hidden className="absolute inset-0 grid-lines opacity-60" />
        <div className="relative grid grid-cols-1 gap-10 px-6 py-16 sm:gap-12 sm:px-12 sm:py-20 lg:grid-cols-12 lg:items-center lg:px-20 lg:py-28">
          <div className="lg:col-span-7">
            <p className="label mb-6 text-lavender-300 sm:mb-8">Contact</p>
            <MaskHeading id="cta-title" lines={title} className="text-[clamp(2.3rem,6vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.045em]" />
            <p className="mt-6 max-w-lg text-base leading-relaxed text-white/70 sm:mt-8 sm:text-lg">{body}</p>
            <div className="mt-8 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap sm:mt-10">
              <LinkButton href="/contact" variant="light" size="lg">
                Start a Conversation
              </LinkButton>
              <LinkButton href="/resume" variant="ghost-dark" size="lg" icon="none">
                View Resume
              </LinkButton>
            </div>
          </div>
          <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[220px] sm:max-w-[300px] lg:col-span-5 lg:max-w-[380px]">
            {[
              { x: -220, y: -160, c: "color-mix(in srgb,var(--color-plum-700) 46%,var(--color-lavender-300) 22%)" },
              { x: 200, y: -140, c: "color-mix(in srgb, var(--color-haze) 56%, transparent)" },
              { x: -160, y: 200, c: "color-mix(in srgb, var(--color-plum-700) 48%, var(--color-lavender-300) 30%)" },
              { x: 230, y: 180, c: "color-mix(in srgb, var(--color-plum-700) 86%, transparent)" },
            ].map((l, i) => (
              <span
                key={i}
                data-cta-light
                data-x={l.x}
                data-y={l.y}
                className="absolute top-1/2 left-1/2 -mt-[150px] -ml-[150px] size-[300px] rounded-full"
                style={{ background: `radial-gradient(circle, ${l.c}, transparent 65%)` }}
              />
            ))}
            <div data-cta-core className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-lavender-300)_46%,transparent),color-mix(in_srgb,var(--color-plum-700)_14%,var(--color-lavender-300)_6%)_60%,transparent_75%)]" />
            <div className="absolute inset-[22%] grid place-items-center rounded-[36%] border border-white/15 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_40px_80px_-30px_rgba(0,0,0,0.6)]">
              <span data-cta-mark className="block w-[58%] text-white">
                <ARMark title="" className="h-auto w-full lg:drop-shadow-[0_0_24px_color-mix(in_srgb,var(--color-plum-700)_49%,var(--color-lavender-300)_23%)]" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
