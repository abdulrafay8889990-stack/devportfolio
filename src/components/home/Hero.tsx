"use client";

import Image from "next/image";
import { Cloud, Code2, Server, Sparkles } from "lucide-react";
import { useRef } from "react";
import { LinkButton } from "@/components/ui/Button";
import { useContent } from "@/components/ContentProvider";
import { LOADER_HOLD_MS } from "@/components/layout/Chrome";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { isLite, useGsapContext } from "@/lib/motion/hooks";

const heroTech = ["React.js", "Next.js", "Node.js", "Express.js", "Python", "FastAPI", "OpenAI"];

export function Hero() {
  const { profile } = useContent();
  const root = useRef<HTMLElement>(null);

  useGsapContext(root, ({ desktop, motion, reduce }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion || reduce) {
      gsap.set(q("[data-intro], [data-hero-title-line], [data-hero-tech]"), { autoAlpha: 1, y: 0, scale: 1 });
      return;
    }

    // Start just before the loader finishes fading so the intro overlaps its exit.
    const loaderDelay = document.documentElement.classList.contains("ar-skip-loader") ? 0 : LOADER_HOLD_MS / 1000 + 0.15;
    const nav = document.getElementById("site-nav");
    const tl = gsap.timeline({ delay: loaderDelay, defaults: { ease: "power3.out" } });
    if (nav) tl.fromTo(nav, { y: -18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, clearProps: "transform" }, 0);
    tl.fromTo(q("[data-hero-label]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.1);
    q("[data-hero-title-line]").forEach((line, index) => {
      tl.fromTo(line, { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: 0.82 }, 0.2 + index * 0.12);
    });
    tl.fromTo(q("[data-hero-copy]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.55)
      .fromTo(q("[data-hero-tech]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.04 }, 0.62)
      .fromTo(q("[data-hero-actions]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.74)
      .fromTo(q("[data-hero-portrait]"), { autoAlpha: 0, y: 38, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.95 }, 0.48)
      .fromTo(q("[data-hero-card]"), { autoAlpha: 0, y: 20, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.62, stagger: 0.09 }, 0.92)
      .fromTo(q("[data-hero-orbit]"), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 0.8);

    const lite = isLite();
    // Ambient: the halo behind the portrait breathes slowly (desktop with a real GPU only).
    if (!lite && desktop) gsap.to(q("[data-hero-glow]"), { scale: 1.07, opacity: 0.82, duration: 4.5, ease: "sine.inOut", repeat: -1, yoyo: true });

    if (desktop) {
      // The sticky hero sits under the whole page; stop painting it once the next section covers it.
      ScrollTrigger.create({
        trigger: root.current,
        start: "bottom+=80 top",
        onEnter: () => gsap.set(root.current, { visibility: "hidden" }),
        onLeaveBack: () => gsap.set(root.current, { visibility: "visible" }),
      });
    }

    if (!desktop && !lite) {
      // Phones/tablets (the hero isn't sticky here): the copy drifts up and fades while the portrait lags behind.
      const scroll = { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.5 };
      gsap.to(q("[data-hero-copyblock]"), { y: -50, autoAlpha: 0.25, ease: "none", scrollTrigger: scroll });
      gsap.to(q("[data-hero-visual]"), { y: 60, ease: "none", scrollTrigger: scroll });
    }

    if (desktop && !lite) {
      // Sticky reveal: as the next section scrolls up over the pinned hero, the stage eases back.
      gsap.to(q("[data-hero-stage]"), {
        scale: 0.95,
        y: -26,
        autoAlpha: 0.65,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      gsap.to(q("[data-hero-portrait]"), {
        y: -12,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      gsap.to(q("[data-hero-card='left']"), {
        x: -20,
        y: -10,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      gsap.to(q("[data-hero-card='right']"), {
        x: 20,
        y: -10,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
      });
    }
  });

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative z-0 bg-plum-900 text-white lg:sticky lg:top-0">
      <div className="on-dark relative min-h-svh overflow-hidden bg-plum-900 lg:h-svh lg:min-h-[640px]">
        <div data-intro aria-hidden className="absolute inset-0 bg-gradient-hero" />
        <div aria-hidden className="absolute inset-0 grid-lines-dark opacity-50 [mask-image:linear-gradient(180deg,black,transparent_90%)]" />

        <div data-hero-stage className="container-x relative z-10 flex min-h-[inherit] flex-col pt-28 sm:pt-32 lg:h-full lg:min-h-0 lg:pt-[7.5rem]">
          <div data-hero-copyblock className="relative z-30 mx-auto flex w-full max-w-[1020px] flex-col items-center text-center">
            {/* The name line is the page's H1 (what search engines read as the topic); the large tagline is display copy. */}
            <h1 id="hero-title" data-hero-label data-intro className="flex items-center gap-2 text-[0.66rem] font-semibold tracking-[0.16em] text-lavender-300 uppercase sm:text-[0.78rem] sm:tracking-[0.2em]">
              <span aria-hidden className="size-1.5 rounded-full bg-accent" style={{ boxShadow: "0 0 0 6px color-mix(in srgb, var(--color-accent) 16%, transparent)" }} />
              {profile.name} · Rafay Dev · {profile.role}
            </h1>

            <p className="mt-4 max-w-[980px] font-serif text-[clamp(2.55rem,11.5vw,3.15rem)] leading-[0.86] tracking-[-0.062em] text-white [text-shadow:0_2px_40px_color-mix(in_srgb,var(--color-plum-900)_55%,transparent)] sm:mt-5 sm:text-[clamp(3.15rem,7.3vw,6.4rem)] sm:leading-[0.84]">
              <span className="block overflow-hidden pb-[0.08em]"><span data-hero-title-line className="block">Building scalable</span></span>
              <span className="mt-[0.08em] block overflow-hidden pb-[0.12em]"><span data-hero-title-line className="block italic text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.58)] sm:[-webkit-text-stroke:2px_rgba(255,255,255,0.58)]">&amp; intelligent web apps.</span></span>
            </p>

            <p data-hero-copy data-intro className="relative z-30 mt-4 max-w-[38rem] text-[0.9rem] leading-6 text-white/80 [text-shadow:0_2px_24px_color-mix(in_srgb,var(--color-plum-900)_85%,transparent)] sm:mt-5 sm:text-base sm:leading-7">
              Fast, secure, production-ready products — from React and Next.js to Python services and AI features built on the OpenAI API.
            </p>

            <ul aria-label="Core technologies" className="relative z-30 mt-4 flex max-w-[40rem] flex-wrap justify-center gap-1.5 sm:mt-5 sm:gap-2">
              {heroTech.map((t) => (
                <li key={t} data-hero-tech data-intro className="rounded-full border border-white/15 bg-plum-900/60 px-3 py-1 text-[0.72rem] font-medium text-white/90 sm:text-xs">
                  {t}
                </li>
              ))}
            </ul>

            <div data-hero-actions data-intro className="relative z-30 mt-4 flex w-full flex-col justify-center gap-2.5 px-4 min-[430px]:w-auto min-[430px]:flex-row min-[430px]:px-0 sm:mt-5 sm:gap-3">
              <LinkButton href="/projects" variant="light" size="md" className="w-full min-[430px]:w-auto min-[430px]:px-4 min-[430px]:text-sm">View My Work</LinkButton>
              <LinkButton href="/contact" variant="ghost-dark" size="md" className="w-full bg-plum-900/55 min-[430px]:w-auto min-[430px]:px-4 min-[430px]:text-sm">Let&apos;s Talk</LinkButton>
            </div>
          </div>

          <div data-hero-visual className="pointer-events-none relative mx-auto mt-3 h-[clamp(410px,52svh,500px)] w-full max-w-[1120px] select-none sm:mt-7 sm:h-[600px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[43%] lg:max-w-[1180px]">
            <div
              data-hero-glow
              aria-hidden
              className="absolute inset-x-[14%] bottom-0 mx-auto h-[96%] rounded-[50%]"
              // Same soft halo as before, but drawn as a gradient that fades to nothing at the edge
              // instead of a blur filter — no GPU-heavy filter repaint while scrolling.
              style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--color-lavender-300) 34%, transparent), color-mix(in srgb, var(--color-plum-700) 13%, transparent) 55%, transparent)" }}
            />
            <div data-hero-orbit aria-hidden className="absolute bottom-[-10%] left-1/2 h-[112%] w-[min(82vw,670px)] -translate-x-1/2 rounded-[50%] border border-lavender-300/16" />
            <div data-hero-orbit aria-hidden className="absolute bottom-[-22%] left-1/2 h-[116%] w-[min(96vw,820px)] -translate-x-1/2 rounded-[50%] border border-dashed border-accent/13" />

            <div data-hero-card="left" className="absolute top-[8%] left-[2%] z-20 hidden -rotate-2 items-center gap-3 rounded-[18px] border border-white/70 bg-white px-4 py-3 text-ink shadow-[0_22px_55px_-26px_rgba(0,0,0,0.72)] lg:flex xl:left-[5%]">
              <span className="grid size-10 place-items-center rounded-xl bg-haze text-plum-700"><Code2 aria-hidden className="size-5" /></span>
              <span><strong className="block text-sm font-semibold">Frontend</strong><small className="mt-0.5 block text-xs text-muted-dark">React + Next.js</small></span>
            </div>
            <div data-hero-card="right" className="absolute top-[5%] right-[2%] z-20 hidden rotate-2 items-center gap-3 rounded-[18px] border border-white/70 bg-white px-4 py-3 text-ink shadow-[0_22px_55px_-26px_rgba(0,0,0,0.72)] lg:flex xl:right-[5%]">
              <span className="grid size-10 place-items-center rounded-xl bg-haze text-plum-700"><Server aria-hidden className="size-5" /></span>
              <span><strong className="block text-sm font-semibold">Backend</strong><small className="mt-0.5 block text-xs text-muted-dark">Node.js + Express.js</small></span>
            </div>
            <div data-hero-card="left" className="absolute bottom-[12%] left-[7%] z-20 hidden rotate-1 items-center gap-3 rounded-[18px] border border-white/70 bg-white px-4 py-3 text-ink shadow-[0_22px_55px_-26px_rgba(0,0,0,0.72)] lg:flex xl:left-[12%]">
              <span className="grid size-10 place-items-center rounded-xl bg-haze text-plum-700"><Sparkles aria-hidden className="size-5" /></span>
              <span><strong className="block text-sm font-semibold">AI Integration</strong><small className="mt-0.5 block text-xs text-muted-dark">OpenAI + Python</small></span>
            </div>
            <div data-hero-card="right" className="absolute right-[7%] bottom-[12%] z-20 hidden -rotate-1 items-center gap-3 rounded-[18px] border border-white/70 bg-white px-4 py-3 text-ink shadow-[0_22px_55px_-26px_rgba(0,0,0,0.72)] lg:flex xl:right-[12%]">
              <span className="grid size-10 place-items-center rounded-xl bg-haze text-plum-700"><Cloud aria-hidden className="size-5" /></span>
              <span><strong className="block text-sm font-semibold">Deployment</strong><small className="mt-0.5 block text-xs text-muted-dark">Vercel + Railway</small></span>
            </div>

            <div data-hero-portrait className="absolute bottom-0 left-1/2 z-10 h-full w-full max-w-[430px] -translate-x-1/2 sm:h-[112%] sm:w-[780px] sm:max-w-[680px] lg:h-[min(76svh,820px)] lg:w-[980px] lg:max-w-none">
              <Image src="/images/profile-hero-cutout-v2.png" alt={`${profile.name}, ${profile.role}`} width={1145} height={1374} priority className="h-full w-full object-contain object-bottom lg:drop-shadow-[0_34px_46px_rgba(0,0,0,0.58)]" sizes="(min-width: 1024px) 980px, (min-width: 640px) 680px, (min-width: 430px) 430px, 100vw" />
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
