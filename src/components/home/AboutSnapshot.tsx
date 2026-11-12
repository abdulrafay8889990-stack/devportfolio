"use client";

import Image from "next/image";
import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { LinkButton } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { ScrollRevealText } from "@/components/ui/ScrollRevealText";
import { statValue } from "@/lib/content-utils";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext, useParallax, useReveal } from "@/lib/motion/hooks";

const chips = ["MERN stack", "React & Next.js", "AI integrations", "Python APIs", "Cloud deployment", "Maintainable software"];

const intro =
  "I am Abdul Rafay, a Full-Stack MERN & AI Developer building scalable and intelligent web applications. I work across React.js, Next.js, Node.js, Express.js and Python, with hands-on AI integration using the OpenAI API. I have delivered products at FortDice and TriTechTitan — including FortFiler, the FortDice ERP Portal and the FortDice Marketplace — with a focus on fast, secure, production-ready apps deployed on Vercel, Railway, Render and DigitalOcean.";

export function Portrait({ className = "", caption = true }: { className?: string; caption?: boolean }) {
  const { profile, experience } = useContent();
  const current = experience.roles.find((r) => r.current);
  return (
    <figure className={`relative ${className}`}>
      <div className="relative overflow-hidden rounded-[32px] border border-plum-700/28 bg-plum-900 p-2 shadow-[0_32px_70px_-40px_rgba(20,20,23,0.72)]">
        <div className="relative overflow-hidden rounded-[25px] border border-white/12 bg-plum-900">
          <Image
            src={`${profile.aboutPhoto.src}.webp`}
            alt={`Editorial portrait of ${profile.name}`}
            width={profile.aboutPhoto.width}
            height={profile.aboutPhoto.height}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover object-center brightness-[0.72] contrast-[1.08] saturate-[0.7]"
            sizes="(min-width: 1024px) 440px, 90vw"
          />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_12%_30%,color-mix(in_srgb,var(--color-plum-700)_26%,var(--color-lavender-300)_12%),transparent_42%),linear-gradient(to_bottom,color-mix(in_srgb,var(--color-plum-900)_12%,transparent)_30%,color-mix(in_srgb,var(--color-plum-900)_94%,transparent)_100%)]" />
          <div className="absolute top-4 right-4 rounded-2xl border border-lavender-300/20 bg-plum-900/82 px-4 py-3 text-right shadow-[0_16px_35px_-22px_rgba(0,0,0,0.75)] sm:backdrop-blur-md">
            <span className="block text-[0.66rem] font-semibold tracking-[0.14em] text-lavender-300 uppercase">MERN + AI</span>
            <span className="mt-1 block text-sm font-semibold text-white">Web / AI / Cloud</span>
          </div>
        </div>
      </div>
      {caption ? (
        <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-2xl border border-white/12 bg-plum-900/88 px-5 py-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.72)] sm:backdrop-blur-md">
          <span>
            <span className="block font-semibold text-white">{profile.name}</span>
            <span className="block text-sm text-white/68">{profile.role}</span>
          </span>
          {current ? (
            <span className="flex items-center gap-2 rounded-full bg-lavender-300 px-3 py-1.5 text-xs font-semibold text-ink">
              <span aria-hidden className="size-1.5 rounded-full bg-plum-700" />
              {current.company}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Headline numbers from the profile (projects delivered, years of experience…). */
export function ProfileStats({ className = "" }: { className?: string }) {
  const { profile, projects } = useContent();
  if (!profile.stats.length) return null;
  return (
    <dl className={`grid max-w-xl grid-cols-2 gap-3 ${className}`}>
      {profile.stats.map((s) => (
        <div key={s.label} data-reveal className="flex flex-col gap-2 rounded-[22px] border border-[rgba(20,20,23,0.08)] bg-offwhite px-5 py-5 sm:px-6">
          <dt className="text-sm leading-snug text-muted-dark">{s.label}</dt>
          <dd className="order-first text-[clamp(2.2rem,3.6vw,3rem)] leading-none font-semibold tracking-[-0.045em] text-ink">{statValue(s.value, projects)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AboutSnapshot() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  useParallax(root);
  useGsapContext(root, ({ motion, mobile }) => {
    if (!motion) return;
    gsap.fromTo("[data-about-visual]", { x: mobile ? 0 : 70, y: mobile ? 30 : 0, scale: 0.95, autoAlpha: 0 }, { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 1.1, scrollTrigger: { trigger: "[data-about-visual]", start: "top 80%", once: true } });
  });

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative z-10 overflow-hidden rounded-t-[28px] bg-white shadow-[0_-30px_60px_-30px_rgba(0,0,0,0.55)] sm:rounded-t-[44px]"
    >
      <div className="container-x py-20 sm:py-24 lg:py-28">
        <div data-story-node="IDEA" className="mb-8">
          <Eyebrow>About</Eyebrow>
        </div>
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <MaskHeading id="about-title" lines={["Engineering ideas", "into intelligent products."]} className="text-display font-semibold text-ink" />
            <ScrollRevealText text={intro} className="mt-8 max-w-2xl text-[clamp(1.2rem,1.8vw,1.55rem)] leading-[1.5] tracking-[-0.015em] text-ink" />
            <ProfileStats className="mt-10" />
            <ul data-story-node="DESIGN" className="mt-10 flex flex-wrap gap-2.5" aria-label="Focus areas">
              {chips.map((c) => (
                <li key={c} data-reveal className="rounded-full border border-purple-500/20 bg-mist px-4 py-2 text-sm font-medium text-ink">
                  {c}
                </li>
              ))}
            </ul>
            <div data-reveal className="mt-12">
              <LinkButton href="/about">More About Me</LinkButton>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div data-about-visual className="mx-auto max-w-[460px] lg:mt-6 lg:mr-0">
              <div data-parallax="40">
                <Portrait />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
