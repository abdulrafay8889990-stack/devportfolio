"use client";

import { Briefcase, GraduationCap } from "lucide-react";
import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { Portrait, ProfileStats } from "@/components/home/AboutSnapshot";
import { SectionHeading, Eyebrow } from "@/components/ui/SectionHeading";
import { TechMark } from "@/components/ui/Icons";
import { LinkButton } from "@/components/ui/Button";
import { useParallax, useReveal } from "@/lib/motion/hooks";

const principles = [
  { title: "Clean code", body: "Readable, consistent code that the next developer — often me — can pick up quickly." },
  { title: "Maintainability", body: "Structures that keep working as features are added and requirements change." },
  { title: "Performance", body: "Fast, responsive interfaces that behave well across devices and browsers." },
  { title: "Business first", body: "Translating business requirements into reliable software, not just shipping features." },
];

export function AboutContent() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useParallax(root);
  const { profile, experience, education, skills } = useContent();
  const current = experience.roles.find((r) => r.current);
  const preferred = ["frontend", "backend", "databases"]
    .map((id) => skills.groups.find((g) => g.id === id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const stackGroups = preferred.length ? preferred : skills.groups.slice(0, 3);

  return (
    <div ref={root}>
      {/* Introduction */}
      <section aria-labelledby="intro-title" className="relative z-10 bg-white py-24 lg:py-36">
        <div className="container-x grid grid-cols-1 gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div data-parallax="30" className="mx-auto max-w-[440px]">
              <Portrait />
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow>Introduction</Eyebrow>
            <h2 id="intro-title" data-reveal className="mt-6 text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.25] font-semibold tracking-[-0.03em] text-ink">
              I’m {profile.name} — a {profile.role.toLowerCase()}
              {profile.location ? ` based in ${profile.location}` : ""}.
            </h2>
            <p data-reveal className="mt-8 text-lg leading-relaxed text-muted-dark">{profile.summary}</p>
            <ProfileStats className="mt-10" />
          </div>
        </div>
      </section>

      {/* How I think */}
      <section aria-labelledby="think-title" className="relative z-10 bg-offwhite py-24 lg:py-36">
        <div className="container-x">
          <SectionHeading id="think-title" eyebrow="Approach" lines={["How I think about", "development."]} align="split" intro="Four things I keep in view on every project." />
          <ol className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, i) => (
              <li key={p.title} data-reveal className="rounded-[28px] border border-[rgba(20,20,23,0.08)] bg-white p-7 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(20,20,23,0.5)]">
                <p className="font-mono text-xs text-purple-500">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-10 text-[22px] font-semibold tracking-[-0.02em] text-ink">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-dark">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Frontend + Backend */}
      <section aria-labelledby="fb-title" className="on-dark relative z-10 overflow-hidden bg-ink py-24 text-white lg:py-36">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,color-mix(in_srgb,var(--color-plum-700)_50%,transparent),transparent_60%)]" />
        <div className="container-x relative">
          <SectionHeading id="fb-title" tone="dark" eyebrow="Frontend + Backend" lines={["Two halves,", "one product."]} align="split" intro="The tools I use on each side of the request." />
          <div className="mt-16 grid gap-4 lg:grid-cols-3">
            {stackGroups.map((g) => (
              <article key={g.id} data-reveal className="rounded-[28px] border border-white/10 bg-white/[0.03] p-7 sm:p-9">
                <h3 className="label text-lavender-300">{g.title}</h3>
                <p className="mt-3 text-white/55">{g.blurb}</p>
                <ul className="mt-8 space-y-3">
                  {g.skills.map((s) => (
                    <li key={s.name} className="flex items-center gap-3 border-t border-white/[0.08] pt-3 text-lg">
                      <TechMark skill={s} className="size-5 text-white/70" />
                      {s.name}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Technical strengths */}
      <section aria-labelledby="ts-title" className="relative z-10 bg-white py-24 lg:py-36">
        <div className="container-x">
          <SectionHeading id="ts-title" eyebrow="Technical strengths" lines={["Where the work", "usually lands."]} />
          <div className="mt-16 grid gap-4 lg:grid-cols-2">
            {experience.technical.map((t, i) => (
              <article key={t.title} data-reveal className={`rounded-[32px] p-8 sm:p-12 ${i === 0 ? "bg-mist" : "on-dark bg-plum-700 text-white"}`}>
                <h3 className="text-[clamp(1.6rem,2.6vw,2.25rem)] leading-tight font-semibold tracking-[-0.03em]">{t.title}</h3>
                <p className={`mt-5 text-lg leading-relaxed ${i === 0 ? "text-muted-dark" : "text-white/80"}`}>{t.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Experience snapshot + Education + Current focus */}
      <section aria-labelledby="snap-title" className="relative z-10 bg-offwhite py-24 lg:py-36">
        <div className="container-x grid grid-cols-1 gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading id="snap-title" eyebrow="Snapshot" lines={["Experience", "& education."]} />
            {current ? (
              <div data-reveal className="mt-12 rounded-[28px] bg-ink p-8 text-white on-dark">
                <p className="label text-lavender-300">Current focus</p>
                <p className="mt-5 text-xl leading-snug font-medium tracking-[-0.02em]">
                  {current.role} at {current.company}
                  {education.items[0] ? `, alongside the ${education.items[0].credential} at ${education.items[0].school}` : ""}.
                </p>
                <div className="mt-8">
                  <LinkButton href="/experience" variant="light" size="sm">
                    Full Experience
                  </LinkButton>
                </div>
              </div>
            ) : null}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p data-reveal className="label flex items-center gap-2 text-muted-dark">
              <Briefcase aria-hidden className="size-3.5" /> Experience
            </p>
            <ol className="mt-4 divide-y divide-[rgba(20,20,23,0.1)] border-y border-[rgba(20,20,23,0.1)]">
              {experience.roles.map((r) => (
                <li key={r.company} data-reveal className="flex flex-wrap items-baseline justify-between gap-3 py-6">
                  <div>
                    <p className="text-2xl font-semibold tracking-[-0.025em] text-ink">{r.company}</p>
                    <p className="text-muted-dark">
                      {r.role} · {r.location}
                    </p>
                  </div>
                  <p className="font-mono text-sm text-muted-dark">
                    {r.start} — {r.end}
                  </p>
                </li>
              ))}
            </ol>

            <p data-reveal className="label mt-14 flex items-center gap-2 text-muted-dark">
              <GraduationCap aria-hidden className="size-3.5" /> Education
            </p>
            <ol className="mt-4 divide-y divide-[rgba(20,20,23,0.1)] border-y border-[rgba(20,20,23,0.1)]">
              {education.items.map((e) => (
                <li key={e.school} data-reveal className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 py-6">
                  <div className="min-w-0 flex-1">
                    <p className="text-xl font-semibold tracking-[-0.02em] text-ink">{e.school}</p>
                    <p className="mt-1 text-muted-dark">{e.credential}</p>
                  </div>
                  <p className="font-mono text-sm whitespace-nowrap text-muted-dark">
                    {e.start} — {e.end}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
