"use client";

import Image from "next/image";
import { Braces, Code2, Database, Server } from "lucide-react";
import { useRef } from "react";
import { LinkButton } from "@/components/ui/Button";
import { useContent } from "@/components/ContentProvider";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

export function Hero() {
  const { profile } = useContent();
  const root = useRef<HTMLElement>(null);

  useGsapContext(root, ({ desktop, motion, reduce }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion || reduce) {
      gsap.set(q("[data-intro], [data-hero-title-line]"), { autoAlpha: 1, y: 0, scale: 1 });
      return;
    }

    const loaderDelay = document.documentElement.classList.contains("ar-skip-loader") ? 0 : 0.55;
    const nav = document.getElementById("site-nav");
    const tl = gsap.timeline({ delay: loaderDelay, defaults: { ease: "power3.out" } });
    if (nav) tl.fromTo(nav, { y: -18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, clearProps: "transform" }, 0);
    tl.fromTo(q("[data-hero-label]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.1);
    q("[data-hero-title-line]").forEach((line, index) => {
      tl.fromTo(line, { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, duration: 0.82 }, 0.2 + index * 0.12);
    });
    tl.fromTo(q("[data-hero-copy]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.55)
      .fromTo(q("[data-hero-actions]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.68)
      .fromTo(q("[data-hero-portrait]"), { autoAlpha: 0, y: 38, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.95 }, 0.48)
      .fromTo(q("[data-hero-card]"), { autoAlpha: 0, y: 20, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.62, stagger: 0.09 }, 0.92)
      .fromTo(q("[data-hero-orbit]"), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 0.8);

    // Ambient: the halo behind the portrait breathes slowly.
    gsap.to(q("[data-hero-glow]"), { scale: 1.07, opacity: 0.82, duration: 4.5, ease: "sine.inOut", repeat: -1, yoyo: true });

    if (desktop) {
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
    <section ref={root} aria-labelledby="hero-title" className="relative z-0 bg-[#0C0910] text-white lg:sticky lg:top-0">
      <div className="on-dark relative min-h-svh overflow-hidden bg-[#0C0910] lg:h-svh lg:min-h-[640px]">
        <div data-intro aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_74%,rgba(145,83,156,0.34),transparent_32%),radial-gradient(circle_at_14%_18%,rgba(173,143,193,0.1),transparent_28%),linear-gradient(155deg,#0C0910_0%,#2A1139_58%,#0C0910_100%)]" />
        <div aria-hidden className="absolute inset-0 grid-lines-dark opacity-50 [mask-image:linear-gradient(180deg,black,transparent_90%)]" />

        <div data-hero-stage className="container-x relative z-10 flex min-h-[inherit] flex-col pt-28 sm:pt-32 lg:h-full lg:min-h-0 lg:pt-[7.5rem]">
          <div className="mx-auto flex w-full max-w-[1020px] flex-col items-center text-center">
            <p data-hero-label data-intro className="flex items-center gap-2 text-[0.72rem] font-semibold tracking-[0.2em] text-[#AD8FC1] uppercase sm:text-[0.78rem]">
              <span aria-hidden className="size-1.5 rounded-full bg-[#91539C] shadow-[0_0_0_6px_rgba(145,83,156,0.16)]" />
              Full-Stack Developer · Creative Engineer
            </p>

            <h1 id="hero-title" className="mt-5 max-w-[980px] font-serif text-[clamp(3.15rem,7.3vw,7.1rem)] leading-[0.84] tracking-[-0.062em] text-white">
              <span className="block overflow-hidden pb-[0.08em]"><span data-hero-title-line className="block">Engineering ideas</span></span>
              <span className="mt-[0.08em] block overflow-hidden pb-[0.12em]"><span data-hero-title-line className="block italic text-[#AD8FC1]">into digital products.</span></span>
            </h1>

            <p data-hero-copy data-intro className="relative z-30 mt-5 max-w-[38rem] text-[0.95rem] leading-7 text-white/66 sm:text-base">
              I turn ideas into scalable digital experiences with thoughtful interfaces, dependable backends, and clean architecture.
            </p>

            <div data-hero-actions data-intro className="relative z-30 mt-5 flex w-full flex-col justify-center gap-3 px-4 min-[430px]:w-auto min-[430px]:flex-row min-[430px]:px-0">
              <LinkButton href="/contact" variant="light" size="md" className="w-full min-[430px]:w-auto">Let&apos;s Work Together</LinkButton>
              <LinkButton href="/projects" variant="ghost-dark" size="md" className="w-full min-[430px]:w-auto">Explore My Projects</LinkButton>
            </div>
          </div>

          <div className="pointer-events-none relative mx-auto mt-7 h-[430px] w-full max-w-[1120px] select-none sm:h-[480px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[43%] lg:max-w-[1180px]">
            <div data-hero-glow aria-hidden className="absolute inset-x-[18%] bottom-0 mx-auto h-[92%] rounded-[50%] bg-[radial-gradient(circle,rgba(145,83,156,0.42),rgba(86,40,104,0.13)_48%,transparent_72%)] blur-2xl" />
            <div data-hero-orbit aria-hidden className="absolute bottom-[-10%] left-1/2 h-[112%] w-[min(82vw,670px)] -translate-x-1/2 rounded-[50%] border border-[#AD8FC1]/16" />
            <div data-hero-orbit aria-hidden className="absolute bottom-[-22%] left-1/2 h-[116%] w-[min(96vw,820px)] -translate-x-1/2 rounded-[50%] border border-dashed border-[#91539C]/13" />

            <div data-hero-card="left" data-intro className="absolute top-[8%] left-[2%] z-20 hidden -rotate-2 items-center gap-3 rounded-[18px] border border-white/70 bg-white/[0.94] px-4 py-3 text-[#2A1139] shadow-[0_22px_55px_-26px_rgba(0,0,0,0.72)] backdrop-blur-xl lg:flex xl:left-[5%]">
              <span className="grid size-10 place-items-center rounded-xl bg-[#E2D5E8] text-[#562868]"><Code2 aria-hidden className="size-5" /></span>
              <span><strong className="block text-sm font-semibold">Frontend</strong><small className="mt-0.5 block text-xs text-[#655E69]">React + TypeScript</small></span>
            </div>
            <div data-hero-card="right" data-intro className="absolute top-[5%] right-[2%] z-20 hidden rotate-2 items-center gap-3 rounded-[18px] border border-white/70 bg-white/[0.94] px-4 py-3 text-[#2A1139] shadow-[0_22px_55px_-26px_rgba(0,0,0,0.72)] backdrop-blur-xl lg:flex xl:right-[5%]">
              <span className="grid size-10 place-items-center rounded-xl bg-[#E2D5E8] text-[#562868]"><Server aria-hidden className="size-5" /></span>
              <span><strong className="block text-sm font-semibold">Backend</strong><small className="mt-0.5 block text-xs text-[#655E69]">Node.js + .NET</small></span>
            </div>
            <div data-hero-card="left" data-intro className="absolute bottom-[12%] left-[7%] z-20 hidden rotate-1 items-center gap-3 rounded-[18px] border border-white/70 bg-white/[0.94] px-4 py-3 text-[#2A1139] shadow-[0_22px_55px_-26px_rgba(0,0,0,0.72)] backdrop-blur-xl lg:flex xl:left-[12%]">
              <span className="grid size-10 place-items-center rounded-xl bg-[#E2D5E8] text-[#562868]"><Braces aria-hidden className="size-5" /></span>
              <span><strong className="block text-sm font-semibold">REST APIs</strong><small className="mt-0.5 block text-xs text-[#655E69]">Reliable integrations</small></span>
            </div>
            <div data-hero-card="right" data-intro className="absolute right-[7%] bottom-[12%] z-20 hidden -rotate-1 items-center gap-3 rounded-[18px] border border-white/70 bg-white/[0.94] px-4 py-3 text-[#2A1139] shadow-[0_22px_55px_-26px_rgba(0,0,0,0.72)] backdrop-blur-xl lg:flex xl:right-[12%]">
              <span className="grid size-10 place-items-center rounded-xl bg-[#E2D5E8] text-[#562868]"><Database aria-hidden className="size-5" /></span>
              <span><strong className="block text-sm font-semibold">Data</strong><small className="mt-0.5 block text-xs text-[#655E69]">MongoDB + MySQL</small></span>
            </div>

            <div data-hero-portrait data-intro className="absolute inset-x-0 bottom-0 z-10 mx-auto w-[min(92vw,500px)] sm:w-[520px] lg:w-[500px] min-[1440px]:w-[560px]">
              <Image src={`${profile.heroPhoto.src}.webp`} alt={`${profile.name}, ${profile.role}`} width={profile.heroPhoto.width} height={profile.heroPhoto.height} priority className="h-auto max-h-[440px] w-full object-contain object-bottom drop-shadow-[0_26px_38px_rgba(0,0,0,0.38)] sm:max-h-[520px] lg:max-h-[min(calc(100svh-34rem),560px)] min-[1440px]:max-h-[min(calc(100svh-35rem),640px)]" sizes="(min-width: 1440px) 560px, (min-width: 1024px) 500px, (min-width: 640px) 520px, 92vw" />
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
