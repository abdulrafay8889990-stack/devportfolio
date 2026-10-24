import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { visibleProjects } from "@/lib/content-utils";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, profile } = await getContent();
  const now = new Date();
  const img = (src: string) => `${SITE_URL}${src}.webp`;
  const pages = ["", "/about", "/projects", "/experience", "/skills", "/contact", "/resume"].map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : p === "/about" || p === "/projects" ? 0.9 : 0.8,
    // Portrait on the pages that show it, so it can surface in image search for the name.
    ...(p === "" || p === "/about" ? { images: [img(profile.aboutPhoto.src)] } : {}),
  }));
  // Each case study lists its screenshots and gallery, so they can be indexed in Google Images.
  const work = visibleProjects(projects).map((p) => ({
    url: `${SITE_URL}/projects/${p.slug}`,
    lastModified: now,
    changeFrequency: "yearly" as const,
    priority: 0.6,
    images: [p.images.desktop, p.images.mobile, ...p.gallery].filter((i): i is NonNullable<typeof i> => Boolean(i)).map((i) => img(i.src)),
  }));
  return [...pages, ...work];
}
