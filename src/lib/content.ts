import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { awardsSchema, sectionSchemas, type SectionName, type SiteContent } from "./schema";
import { readFile, writeFile } from "./storage";

const file = (name: SectionName) => `data/${name}.json`;

/** Read + validate one section. `fresh` reads through the storage adapter (used by the dashboard). */
export async function readSection<N extends SectionName>(name: N, { fresh = false } = {}) {
  const raw = fresh ? (await readFile(file(name))).toString("utf8") : await fs.readFile(path.join(process.cwd(), file(name)), "utf8");
  return sectionSchemas[name].parse(JSON.parse(raw)) as ReturnType<(typeof sectionSchemas)[N]["parse"]>;
}

export async function writeSection(name: SectionName, data: unknown) {
  const parsed = sectionSchemas[name].parse(data);
  await writeFile(file(name), JSON.stringify(parsed, null, 2) + "\n", `content: update ${name} via dashboard`);
  return parsed;
}

/** Everything the public site renders. Cached per request/build. */
export const getContent = cache(async (): Promise<SiteContent> => {
  const [profile, experience, education, skills, projects, awards] = await Promise.all([
    readSection("profile"),
    readSection("experience"),
    readSection("education"),
    readSection("skills"),
    readSection("projects"),
    // Older deployments may not have data/awards.json yet — treat that as "no awards".
    readSection("awards").catch(() => awardsSchema.parse({})),
  ]);
  return { profile, experience, education, skills, projects: projects.projects, awards: { ...awards, awards: awards.awards.filter((a) => !a.hidden) } };
});
