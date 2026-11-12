import { Download, ExternalLink } from "lucide-react";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/JsonLd";
import {breadcrumbJsonLd} from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "Abdul Rafay Resume",
    "View the Abdul Rafay (Rafay Dev) resume with full-stack development skills, professional experience, education, core strengths and a downloadable PDF.",
    "/resume",
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-[rgba(20,20,23,0.1)] py-10 md:grid-cols-12 md:gap-10">
      <h2 className="label pt-1.5 text-plum-700 md:col-span-3">{title}</h2>
      <div className="md:col-span-9">{children}</div>
    </section>
  );
}

export default async function ResumePage() {
  const { profile, experience, education, skills, awards: awardsSection } = await getContent();
  const awards = awardsSection.awards;
  const linkedin = profile.socials.find((s) => s.platform === "linkedin" && s.url);
  const website = profile.socials.find((s) => s.platform === "website" && s.url);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Resume", path: "/resume" }])} />
      <PageHero
        eyebrow="Resume"
        lines={["Curriculum", <span key="b" className="text-gradient">vitae.</span>]}
        intro="The same content as my PDF resume, formatted for the web."
        aside={
          <div className="flex flex-wrap gap-3">
            <a
              href={profile.resumePdf}
              download="Abdul-Rafay-Resume.pdf"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 font-medium text-ink transition-[translate,background-color] duration-200 hover:-translate-y-[1.5px] hover:bg-offwhite active:scale-[0.98]"
            >
              <Download aria-hidden className="size-4" /> Download Resume
            </a>
            <a
              href={profile.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/15 px-6 font-medium text-white transition-colors hover:bg-white/[0.06]"
            >
              <ExternalLink aria-hidden className="size-4" /> Open PDF
            </a>
          </div>
        }
      />
      <section className="relative z-10 bg-offwhite py-16 lg:py-24">
        <div className="container-x">
          <article className="mx-auto max-w-5xl rounded-[32px] border border-[rgba(20,20,23,0.08)] bg-white px-6 py-10 shadow-[0_50px_100px_-60px_rgba(20,20,23,0.5)] sm:px-12 sm:py-14">
            <header className="pb-10 text-center">
              <p className="text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.04em] text-ink">{profile.name}</p>
              <p className="mt-1 text-lg text-muted-dark">{profile.role}</p>
              <p className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted-dark">
                <span>{profile.location}</span>
                <a href={`mailto:${profile.email}`} className="text-plum-700 underline-offset-2 hover:underline">
                  {profile.email}
                </a>
                {profile.showPhone && profile.phone ? (
                  <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`} className="text-plum-700 underline-offset-2 hover:underline">
                    {profile.phone}
                  </a>
                ) : null}
                {linkedin ? (
                  <a href={linkedin.url} target="_blank" rel="me noopener noreferrer" className="text-plum-700 underline-offset-2 hover:underline">
                    {linkedin.url.replace(/^https?:\/\/(www\.)?/, "")}
                  </a>
                ) : null}
                {website ? (
                  <a href={website.url} target="_blank" rel="noopener noreferrer" className="text-plum-700 underline-offset-2 hover:underline">
                    {website.url.replace(/^https?:\/\//, "")}
                  </a>
                ) : null}
              </p>
            </header>

            <Row title="Summary">
              <p className="text-lg leading-relaxed text-ink/85">{profile.summary}</p>
            </Row>

            <Row title="Technical skills">
              <dl className="space-y-3">
                {skills.groups.map((g) => (
                  <div key={g.id} className="grid gap-1 sm:grid-cols-[180px_1fr]">
                    <dt className="font-semibold text-ink">{g.title}</dt>
                    <dd className="text-ink/80">{g.skills.map((s) => s.name).join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </Row>

            <Row title="Experience">
              <div className="space-y-10">
                {experience.roles.map((r) => (
                  <div key={r.company}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink">{r.company}</h3>
                      <p className="font-mono text-sm text-muted-dark">
                        {r.start} – {r.end}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-muted-dark italic">
                      <span>{r.role}</span>
                      <span>{r.location}</span>
                    </div>
                    <ul className="mt-4 space-y-2">
                      {r.bullets.map((b) => (
                        <li key={b} className="flex gap-3 text-ink/85">
                          <span aria-hidden className="mt-[10px] size-1.5 shrink-0 rounded-full bg-purple-500" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Row>

            <Row title="Technical experience">
              <div className="space-y-5">
                {experience.technical.map((t) => (
                  <p key={t.title} className="leading-relaxed text-ink/85">
                    <strong className="font-semibold text-ink">{t.title}</strong> — {t.body}
                  </p>
                ))}
              </div>
            </Row>

            <Row title="Education">
              <div className="space-y-6">
                {education.items.map((e) => (
                  <div key={e.school}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink">{e.school}</h3>
                      <p className="font-mono text-sm text-muted-dark">
                        {e.start} – {e.end}
                      </p>
                    </div>
                    <p className="text-ink/80">
                      {e.credential}
                      {e.field && !e.credential.includes(e.field) ? ` — ${e.field}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </Row>

            {awards.length ? (
              <Row title="Achievements">
                <ul className="space-y-3">
                  {awards.map((a) => (
                    <li key={a.title}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-ink/85">
                          <strong className="font-semibold text-ink">{a.title}</strong>
                          {a.position ? ` — ${a.position}` : ""}
                          {a.organizer ? `, ${a.organizer}` : ""}
                        </p>
                        {a.year ? <p className="font-mono text-sm text-muted-dark">{a.year}</p> : null}
                      </div>
                      {a.description ? <p className="mt-1 leading-relaxed text-ink/75">{a.description}</p> : null}
                    </li>
                  ))}
                </ul>
              </Row>
            ) : null}

            <Row title="Core strengths">
              <ul className="flex flex-wrap gap-2">
                {education.strengths.map((s) => (
                  <li key={s} className="rounded-full bg-mist px-3.5 py-1.5 text-sm font-medium text-plum-900">
                    {s}
                  </li>
                ))}
              </ul>
            </Row>
          </article>
        </div>
      </section>
    </>
  );
}
