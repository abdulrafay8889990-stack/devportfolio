import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { visibleProjects } from "@/lib/content-utils";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getContent();
  const now = new Date();
  const pages = ["", "/about", "/projects", "/experience", "/skills", "/contact", "/resume"].map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : p === "/about" || p === "/projects" ? 0.9 : 0.8,
  }));
  const work = visibleProjects(projects).map((p) => ({ url: `${SITE_URL}/projects/${p.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.6 }));
  return [...pages, ...work];
}
