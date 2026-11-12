// Pure helpers over site content — safe for both server and client components.
import type { Profile, Project, Skill, SkillGroup } from "./schema";

// Always emit one stable production origin for canonical URLs, sitemaps and structured data.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const vercelUrl = vercelHost ? `https://${vercelHost}` : "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || vercelUrl || "https://abdulrafay.runs-on.dev").replace(/\/$/, "");

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** Socials with a URL, in dashboard order. */
export function activeSocials(profile: Profile) {
  return profile.socials.filter((s) => s.url);
}

/** Projects that are shown on the public site (not disabled in the dashboard). */
export function visibleProjects(projects: Project[]) {
  return projects.filter((p) => !p.hidden);
}

/**
 * A profile stat's display value. "auto" counts every project in the dashboard (hidden ones are
 * still delivered work), so adding a project updates the number everywhere.
 */
export function statValue(value: string, projects: Project[]) {
  return value.trim().toLowerCase() === "auto" ? `${projects.length}+` : value;
}

/** Image alt text for a project's main screenshot ("…website" vs "…desktop app"). */
export function screenshotAlt(project: Pick<Project, "name" | "category">) {
  return `Screenshot of the ${project.name} ${project.category === "Desktop App" ? "desktop app" : "website"}`;
}

export function featuredProjects(projects: Project[]) {
  const visible = visibleProjects(projects);
  const featured = visible.filter((p) => p.featured);
  return (featured.length ? featured : visible).slice(0, 4);
}

export function nextProject(projects: Project[], slug: string) {
  const visible = visibleProjects(projects);
  const i = visible.findIndex((p) => p.slug === slug);
  return visible[(i + 1) % visible.length];
}

export function projectCategoriesIn(projects: Project[]) {
  return Array.from(new Set(projects.map((p) => p.category)));
}

export function hostname(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/** Deduplicated skills flagged for the marquee, in group order. */
export function marqueeSkills(groups: SkillGroup[]): Skill[] {
  const seen = new Set<string>();
  const out: Skill[] = [];
  for (const g of groups)
    for (const s of g.skills) {
      const key = s.name.toLowerCase().replace(/\s*\(.*\)/, "");
      if (!s.marquee || seen.has(key)) continue;
      seen.add(key);
      out.push(s);
    }
  return out;
}
