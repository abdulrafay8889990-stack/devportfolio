"use client";

import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { photoSources } from "@/lib/content-utils";
import { LinkButton } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext, useParallax, useReveal } from "@/lib/motion/hooks";

const chips = ["Frontend engineering", "Backend development", "REST APIs", "Databases", "Responsive experiences", "Maintainable software"];

export function Portrait({ className = "", caption = true }: { className?: string; caption?: boolean }) {
  const { profile, experience } = useContent();
  const current = experience.roles.find((r) => r.current);
  const photo = photoSources(profile);
  return (
    <figure className={`relative ${className}`}>
      <div className="relative overflow-hidden rounded-[32px] bg-[radial-gradient(circle_at_50%_30%,#562868_0%,#2a1139_45%,#0c0910_100%)] shadow-[0_50px_100px_-40px_rgba(42,17,57,0.65)]">
        <div aria-hidden className="absolute inset-0 grid-lines opacity-60" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_35%,rgba(145,83,156,0.45),transparent_75%)]" />
        <picture>
          <source srcSet={photo.avif} type="image/avif" />
          <source srcSet={photo.webp} type="image/webp" />
          <img
            src={photo.jpg}
            alt={`Portrait of ${profile.name}`}
            width={profile.photo.width}
            height={profile.photo.height}
            loading="lazy"
            decoding="async"
            className="relative aspect-[4/5] w-full object-cover object-[50%_30%] [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
          />
        </picture>
      </div>
      {caption ? (
        <figcaption className="glass-light absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-2xl px-5 py-4 shadow-[0_20px_40px_-20px_rgba(42,17,57,0.4)]">
          <span>
            <span className="block font-semibold text-ink">{profile.name}</span>
            <span className="block text-sm text-muted-dark">{profile.role}</span>
          </span>
          {current ? (
            <span className="flex items-center gap-2 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-white">
              <span aria-hidden className="size-1.5 rounded-full bg-[#7ee2a8]" />
              {current.company}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function AboutSnapshot() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  useParallax(root);
  useGsapContext(root, ({ motion, mobile }) => {
    if (!motion) return;
    gsap.fromTo(
      "[data-about-visual]",
      { x: mobile ? 0 : 70, y: mobile ? 30 : 0, scale: 0.95, autoAlpha: 0 },
      {
        x: 0,
        y: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 1.1,
        scrollTrigger: { trigger: "[data-about-visual]", start: "top 80%", once: true },
      },
    );
  });

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative z-10 -mt-px overflow-hidden rounded-t-[40px] bg-gradient-light shadow-[0_-40px_80px_-30px_rgba(12,9,16,0.6)] lg:rounded-t-[56px]"
    >
      <div className="container-x py-24 lg:py-36">
        <div data-story-node="IDEA" className="mb-8">
          <Eyebrow>About</Eyebrow>
        </div>
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <MaskHeading id="about-title" lines={["Engineering ideas", "into real products."]} className="text-display font-semibold text-ink" />
            <p data-reveal className="mt-10 max-w-2xl text-[clamp(1.25rem,1.9vw,1.6rem)] leading-[1.45] tracking-[-0.015em] text-ink">
              I build responsive interfaces, reliable APIs and database-backed products — working across the frontend,
              the backend and everything that connects them.
            </p>
            <p data-reveal className="mt-6 max-w-xl text-lg leading-relaxed text-muted-dark">
              Day to day that means React and AngularJS on the client, Node.js, Express and ASP.NET on the server, and
              MongoDB or MySQL underneath — with a steady focus on clean, maintainable code and performance.
            </p>
            <ul data-story-node="DESIGN" className="mt-10 flex flex-wrap gap-2.5" aria-label="Focus areas">
              {chips.map((c) => (
                <li key={c} data-reveal className="rounded-full border border-[rgba(42,17,57,0.12)] bg-white px-4 py-2 text-sm font-medium text-ink">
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
