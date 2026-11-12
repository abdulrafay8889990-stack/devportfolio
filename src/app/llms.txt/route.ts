import { getContent } from "@/lib/content";
import { activeSocials, visibleProjects } from "@/lib/content-utils";
import { profileHighlights, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

/** /llms.txt — a plain-text profile for AI assistants and answer engines (llmstxt.org format). */
export async function GET() {
  const content = await getContent();
  const { profile, experience, skills } = content;
  const { projects: delivered, years } = profileHighlights(content);
  const facts = [delivered && `${delivered} projects delivered`, years && `${years} year of professional experience`].filter(Boolean).join(", ");
  const projects = visibleProjects(content.projects);

  const lines = [
    `# ${profile.name} (Rafay Dev)`,
    "",
    `> ${profile.role}${profile.location ? ` in ${profile.location}` : ""}${facts ? ` — ${facts}` : ""}.`,
    "",
    profile.summary,
    "",
    "## Pages",
    `- [Home](${SITE_URL}/): overview, featured work and contact`,
    `- [About](${SITE_URL}/about): background, approach and stack`,
    `- [Work](${SITE_URL}/projects): all projects with case studies`,
    `- [Experience](${SITE_URL}/experience): roles and responsibilities`,
    `- [Skills](${SITE_URL}/skills): languages, frameworks and tools`,
    `- [Resume](${SITE_URL}/resume): full CV with PDF download`,
    `- [Contact](${SITE_URL}/contact): email and contact form`,
    "",
    "## Experience",
    ...experience.roles.map((r) => `- ${r.role}, ${r.company} (${r.start} – ${r.end})${r.location ? `, ${r.location}` : ""}`),
    "",
    "## Projects",
    ...projects.map((p) => `- [${p.name}](${SITE_URL}/projects/${p.slug}): ${p.overview || p.type}${p.stack.length ? ` Stack: ${p.stack.join(", ")}.` : ""}`),
    "",
    ...(content.awards.awards.length
      ? ["## Awards", ...content.awards.awards.map((a) => `- ${a.title}${a.position ? ` — ${a.position}` : ""}${a.organizer ? `, ${a.organizer}` : ""}${a.year ? ` (${a.year})` : ""}`), ""]
      : []),
    "## Skills",
    ...skills.groups.map((g) => `- ${g.title}: ${g.skills.map((s) => s.name).join(", ")}`),
    "",
    "## Contact",
    `- Email: ${profile.email}`,
    ...activeSocials(profile).map((s) => `- ${s.label}: ${s.url}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
