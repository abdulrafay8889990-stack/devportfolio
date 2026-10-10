"use client";

import { useRef } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext, useReveal } from "@/lib/motion/hooks";

const steps = [
  { title: "Understand", body: "Clarify the business goal, the users and the constraints before writing code." },
  { title: "Plan", body: "Break requirements into data models, API routes and UI components." },
  { title: "Design", body: "Shape interfaces and flows — responsive from the very first layout." },
  { title: "Develop", body: "Build frontend and backend together, keeping the code clean and maintainable." },
  { title: "Test", body: "Check behaviour across devices and browsers, and fix issues early." },
  { title: "Ship & Improve", body: "Deploy, support and keep refining after launch." },
];

export function ProcessStep({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <li data-step className="group/step relative pt-10 lg:pt-14" data-active="false">
      <span
        aria-hidden
        className="absolute top-0 left-0 block size-[13px] -translate-y-1/2 rounded-full border-2 border-[#d8cce0] bg-white transition-all duration-500 group-data-[active=true]/step:border-purple-500 group-data-[active=true]/step:bg-purple-500 lg:top-0"
      />
      <p className="font-mono text-sm text-muted transition-colors duration-500 group-data-[active=true]/step:text-purple-500">{String(n).padStart(2, "0")}</p>
      <h3 className="mt-3 text-[22px] font-semibold tracking-[-0.02em] text-ink/55 transition-colors duration-500 group-data-[active=true]/step:text-ink">
        {title}
      </h3>
      <p className="mt-3 max-w-[16rem] text-[15px] leading-relaxed text-muted-dark/90 transition-colors duration-500 group-data-[active=true]/step:text-muted-dark">
        {body}
      </p>
    </li>
  );
}

/** "How I build." — a horizontal journey pinned on desktop; a purple node travels the line. */
export function Process() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGsapContext(root, ({ desktop, reduce }) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const items = q("[data-step]");
    const setActive = (count: number) => items.forEach((s, i) => (s.dataset.active = String(i < count)));

    if (reduce) {
      setActive(items.length);
      gsap.set(q("[data-process-fill]"), { scaleX: 1, scaleY: 1 });
      return;
    }

    if (desktop) {
      gsap.set(q("[data-process-node]"), { left: "0%" });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: q("[data-process-pin]")[0],
          start: "center center",
          end: "+=110%",
          pin: true,
          scrub: 0.5,
          onUpdate: (self) => setActive(Math.min(items.length, Math.floor(self.progress * items.length) + 1)),
        },
        defaults: { ease: "none" },
      });
      tl.fromTo(q("[data-process-fill]"), { scaleX: 0 }, { scaleX: 1 }, 0).fromTo(q("[data-process-node]"), { left: "0%" }, { left: "100%" }, 0);
      setActive(1);
      return;
    }

    // Tablet / mobile: vertical line fills as you read; steps activate as they enter.
    gsap.fromTo(
      q("[data-process-fill]"),
      { scaleY: 0 },
      { scaleY: 1, ease: "none", scrollTrigger: { trigger: q("ol")[0], start: "top 70%", end: "bottom 60%", scrub: true } },
    );
    items.forEach((s) =>
      gsap.to(s, { scrollTrigger: { trigger: s, start: "top 70%", onEnter: () => (s.dataset.active = "true"), onLeaveBack: () => (s.dataset.active = "false") } }),
    );
  });

  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="relative z-10 overflow-hidden bg-offwhite py-24 lg:py-0">
      <div data-process-pin className="container-x lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-24">
        <SectionHeading
          id="process-title"
          eyebrow="Process"
          lines={["How I build."]}
          align="split"
          intro="A steady, repeatable path from a requirement to a working product."
        />
        <div className="relative mt-16 lg:mt-24">
          {/* desktop horizontal line */}
          <div aria-hidden className="absolute top-0 right-0 left-0 hidden h-px bg-[rgba(42,17,57,0.12)] lg:block">
            <div data-process-fill className="absolute inset-0 origin-left bg-gradient-to-r from-plum-700 via-purple-500 to-lavender-300" />
            <span
              data-process-node
              className="absolute top-1/2 left-0 block size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500 shadow-[0_0_0_6px_rgba(145,83,156,0.18),0_0_24px_rgba(145,83,156,0.8)]"
            />
          </div>
          {/* mobile vertical line */}
          <div aria-hidden className="absolute top-0 bottom-0 left-[6px] w-px bg-[rgba(42,17,57,0.12)] lg:hidden">
            <div data-process-fill className="absolute inset-0 origin-top bg-gradient-to-b from-purple-500 to-lavender-300" />
          </div>
          <ol className="grid gap-2 pl-8 lg:grid-cols-6 lg:gap-8 lg:pl-0 [&>li>span]:max-lg:-left-8 [&>li>span]:max-lg:top-[52px]">
            {steps.map((s, i) => (
              <ProcessStep key={s.title} n={i + 1} title={s.title} body={s.body} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
