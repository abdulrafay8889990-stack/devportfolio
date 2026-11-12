"use client";

import { ArrowUpRight, Award as AwardIcon, Medal, Trophy } from "lucide-react";
import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { useReveal } from "@/lib/motion/hooks";
import type { Award } from "@/lib/schema";

/** First places get a trophy, other podium finishes a medal, everything else a ribbon. */
function iconFor(position: string) {
  const p = position.toLowerCase();
  if (/winner|1st|first|champion|gold/.test(p)) return Trophy;
  if (/2nd|3rd|second|third|runner|silver|bronze/.test(p)) return Medal;
  return AwardIcon;
}

function AwardPhoto({ image, className, alt = "" }: { image: Award["images"][number]; className: string; alt?: string }) {
  return (
    <picture className={`block overflow-hidden bg-white/5 ${className}`}>
      <source srcSet={`${image.src}.avif`} type="image/avif" />
      <img src={`${image.src}.webp`} alt={alt} width={image.width} height={image.height} loading="lazy" decoding="async" className="h-full w-full object-cover" />
    </picture>
  );
}

function AwardCard({ award, index }: { award: Award; index: number }) {
  const Icon = iconFor(award.position);
  const meta = [award.organizer, award.year].filter(Boolean).join(" · ");
  const [cover, ...more] = award.images;
  // Links into this site (e.g. /projects/campus-coin) stay in the same tab with the route transition.
  const internal = award.link.startsWith("/");
  const body = (
    <>
      {cover ? (
        <div className="-mx-6 -mt-6 mb-6 sm:-mx-7 sm:-mt-7">
          <AwardPhoto image={cover} alt={`${award.title}${award.position ? ` ${award.position.toLowerCase()}` : ""} — ${award.organizer || "award"}`} className="aspect-[16/10] w-full rounded-t-[28px]" />
          {more.length ? (
            <ul className="grid grid-cols-4 gap-1.5 px-1.5 pt-1.5" aria-label={`More photos from ${award.title}`}>
              {more.slice(0, 4).map((img) => (
                <li key={img.src}>
                  <AwardPhoto image={img} className="aspect-square w-full rounded-xl" />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-ink shadow-[0_14px_30px_-14px_rgba(0,0,0,0.7)]">
          <Icon aria-hidden className="size-[22px]" strokeWidth={1.75} />
        </span>
        <span className="font-mono text-xs text-white/40">{String(index + 1).padStart(2, "0")}</span>
      </div>
      {award.position ? (
        <p className="mt-8 inline-flex w-fit rounded-full border border-lavender-300/30 bg-lavender-300/10 px-3 py-1 text-xs font-semibold tracking-[0.08em] text-lavender-300 uppercase">
          {award.position}
        </p>
      ) : null}
      <h3 className="mt-4 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight font-semibold tracking-[-0.03em] text-white">{award.title}</h3>
      {meta ? <p className="mt-1.5 text-sm text-white/55">{meta}</p> : null}
      {award.description ? <p className="mt-4 text-[15px] leading-relaxed text-white/70">{award.description}</p> : null}
      {award.link ? (
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-lavender-300 group-hover:text-white">
          {internal ? "View project" : "View"} <ArrowUpRight aria-hidden className="size-4" />
        </span>
      ) : null}
    </>
  );
  const card =
    "group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-6 transition-[translate,border-color,background-color] duration-300 ease-[var(--ease-premium)] hover:-translate-y-1 hover:border-lavender-300/35 hover:bg-white/[0.07] sm:p-7";
  return (
    <li data-reveal>
      {award.link && internal ? (
        <TransitionLink href={award.link} className={card}>
          {body}
        </TransitionLink>
      ) : award.link ? (
        <a href={award.link} target="_blank" rel="noopener noreferrer" className={card}>
          {body}
        </a>
      ) : (
        <div className={card}>{body}</div>
      )}
    </li>
  );
}

/** Competition wins — content comes from data/awards.json (Dashboard → Awards). */
export function Awards({ className = "" }: { className?: string }) {
  const { eyebrow, title, titleAccent, intro, awards } = useContent().awards;
  const root = useRef<HTMLElement>(null);
  useReveal(root, [awards.length]);
  if (!awards.length) return null;

  return (
    <section ref={root} id="awards" aria-labelledby="awards-title" className={`on-dark relative z-10 overflow-hidden bg-ink text-white ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_srgb,var(--color-plum-700)_38%,transparent),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-40 [mask-image:linear-gradient(180deg,black,transparent_85%)]" />
      <div className="container-x relative py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            {eyebrow ? <Eyebrow tone="dark">{eyebrow}</Eyebrow> : null}
            <MaskHeading
              id="awards-title"
              lines={[title || "Awards", ...(titleAccent ? [<span key="b" className="text-gradient">{titleAccent}</span>] : [])]}
              className="mt-6 text-display font-semibold text-white"
            />
          </div>
          {intro ? <p data-reveal className="max-w-md text-base leading-relaxed text-white/65 lg:col-span-5 lg:justify-self-end">{intro}</p> : null}
        </div>
        <ul className={`mt-12 grid grid-cols-1 gap-4 lg:mt-16 lg:gap-5 ${awards.length > 1 ? "md:grid-cols-2" : ""} ${awards.length > 2 ? "xl:grid-cols-3" : ""}`}>
          {awards.map((a, i) => (
            <AwardCard key={`${a.title}-${i}`} award={a} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
