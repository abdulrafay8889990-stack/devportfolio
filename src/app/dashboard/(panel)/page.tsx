import Link from "next/link";
import { ArrowRight, Briefcase, FolderKanban, GraduationCap, Mail, Sparkles, UserRound } from "lucide-react";
import { PageTitle } from "@/components/dashboard/DashboardShell";
import { readSection } from "@/lib/content";
import { storageMode } from "@/lib/storage";
import { smtpConfigured } from "@/lib/mailer";
import { requireAdmin } from "@/lib/credentials";

export default async function Overview() {
  await requireAdmin();
  const [profile, projects, experience, skills, education] = await Promise.all([
    readSection("profile", { fresh: true }),
    readSection("projects", { fresh: true }),
    readSection("experience", { fresh: true }),
    readSection("skills", { fresh: true }),
    readSection("education", { fresh: true }),
  ]);
  const mode = storageMode();
  const smtp = smtpConfigured();
  const stats = [
    { label: "Projects", value: projects.projects.length, note: `${projects.projects.filter((p) => p.featured).length} featured`, href: "/dashboard/projects", icon: FolderKanban },
    { label: "Roles", value: experience.roles.length, note: experience.roles.find((r) => r.current)?.company ?? "—", href: "/dashboard/experience", icon: Briefcase },
    { label: "Skills", value: skills.groups.reduce((n, g) => n + g.skills.length, 0), note: `${skills.groups.length} groups`, href: "/dashboard/skills", icon: Sparkles },
    { label: "Education", value: education.items.length, note: `${education.strengths.length} strengths`, href: "/dashboard/education", icon: GraduationCap },
    { label: "Social links", value: profile.socials.filter((s) => s.url).length, note: "visible", href: "/dashboard/contact", icon: UserRound },
  ];
  const incomplete = projects.projects.filter((p) => !p.stack.length || !p.overview);

  return (
    <>
      <PageTitle
        title={`Welcome back, ${profile.name.split(" ")[0]}`}
        description="Everything on the site comes from the JSON files in /data. Edit them here — changes are validated before they're saved."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className="group rounded-[22px] border border-[rgba(20,20,23,0.08)] bg-white p-5 transition-[translate,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-35px_rgba(20,20,23,0.6)]"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-mist text-plum-700">
                  <Icon className="size-[18px]" />
                </span>
                <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-plum-700" />
              </div>
              <p className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-ink">{s.value}</p>
              <p className="text-sm text-muted-dark">
                {s.label} · {s.note}
              </p>
            </Link>
          );
        })}
        <div className="on-dark rounded-[22px] border border-[rgba(20,20,23,0.08)] bg-ink p-5 text-white">
          <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-lavender-300">
            <Mail className="size-[18px]" />
          </span>
          <p className="mt-5 text-lg font-semibold">Contact form</p>
          <p className="text-sm text-white/60">{smtp ? "SMTP configured — messages are emailed to you." : "SMTP not configured yet."}</p>
          <Link href="/dashboard/settings" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-lavender-300 hover:underline">
            Settings <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[22px] border border-[rgba(20,20,23,0.08)] bg-white p-6">
          <h2 className="font-semibold text-ink">Where saves go</h2>
          {mode === "github" ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-dark">
              <strong className="text-ink">GitHub mode.</strong> Each save is committed to{" "}
              <code className="rounded bg-mist px-1">{process.env.GITHUB_REPO}</code>; your host redeploys the live site automatically (usually 1–3 minutes).
            </p>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-muted-dark">
              <strong className="text-ink">Filesystem mode.</strong> Saves write straight to <code className="rounded bg-mist px-1">data/*.json</code> and{" "}
              <code className="rounded bg-mist px-1">public/</code>. Run the dashboard locally, then commit &amp; push to publish — or set{" "}
              <code className="rounded bg-mist px-1">GITHUB_TOKEN</code> + <code className="rounded bg-mist px-1">GITHUB_REPO</code> to edit the live site.
            </p>
          )}
        </section>
        <section className="rounded-[22px] border border-[rgba(20,20,23,0.08)] bg-white p-6">
          <h2 className="font-semibold text-ink">Projects missing case-study details</h2>
          {incomplete.length ? (
            <ul className="mt-3 space-y-1.5 text-sm">
              {incomplete.map((p) => (
                <li key={p.slug} className="flex items-center justify-between gap-3">
                  <Link href="/dashboard/projects" className="text-ink hover:text-plum-700">
                    {p.name}
                  </Link>
                  <span className="text-xs text-muted-dark">{[!p.overview && "overview", !p.stack.length && "stack"].filter(Boolean).join(", ")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted-dark">Every project has an overview and a stack.</p>
          )}
        </section>
      </div>
    </>
  );
}
