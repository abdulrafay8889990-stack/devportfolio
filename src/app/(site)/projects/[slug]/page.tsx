import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/projects/CaseStudy";
import { JsonLd } from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { nextProject, visibleProjects } from "@/lib/content-utils";
import { awardLabels, breadcrumbJsonLd, pageMetadata, SITE_URL } from "@/lib/seo";

type Params = { slug: string };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  const { projects } = await getContent();
  return visibleProjects(projects).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const { projects, profile } = await getContent();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const summary = (project.overview || project.type).replace(/\.\s*$/, "");
  const credit = ` — by ${profile.name} (Rafay Dev)${project.stack.length ? ` with ${project.stack.slice(0, 3).join(", ")}` : ""}.`;
  return pageMetadata({
    title: `${project.name} — ${project.type}`,
    shortTitle: project.name,
    // The project summary leads; the credit is added only when it fits in the snippet.
    description: summary.length + credit.length <= 160 ? summary + credit : `${summary}.`,
    path: `/projects/${project.slug}`,
    name: profile.name,
    ownImage: true, // ./opengraph-image.tsx renders this project's share card
  });
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { projects, awards } = await getContent();
  const project = projects.find((p) => p.slug === slug);
  if (!project || project.hidden) notFound();
  const next = nextProject(projects, slug);
  // Awards that link to this case study (e.g. TechWiz 7 → Campus Coin) are attached to the project.
  const won = awardLabels(awards.awards.filter((a) => a.link === `/projects/${project.slug}`));
  const desktopApp = project.category === "Desktop App";

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Work", path: "/projects" },
            { name: project.name, path: `/projects/${project.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": desktopApp ? "SoftwareApplication" : "CreativeWork",
            "@id": `${SITE_URL}/projects/${project.slug}#project`,
            ...(desktopApp ? { applicationCategory: "BusinessApplication", operatingSystem: "Windows" } : {}),
            ...(won.length ? { award: won } : {}),
            name: project.name,
            description: project.overview || project.type,
            url: `${SITE_URL}/projects/${project.slug}`,
            ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
            image: [project.images.desktop, project.images.mobile, ...project.gallery]
              .filter((i): i is NonNullable<typeof i> => Boolean(i))
              .slice(0, 8)
              .map((i) => `${SITE_URL}${i.src}.webp`),
            ...(project.year ? { dateCreated: project.year } : {}),
            creator: { "@id": `${SITE_URL}/#person` },
            author: { "@id": `${SITE_URL}/#person` },
            ...(project.features.length ? { abstract: project.features.join("; ") } : {}),
            mainEntityOfPage: `${SITE_URL}/projects/${project.slug}`,
            isPartOf: { "@id": `${SITE_URL}/#website` },
            inLanguage: "en-PK",
            genre: project.category,
            ...(project.stack.length ? { keywords: project.stack.join(", ") } : {}),
          },
        ]}
      />
      <CaseStudy project={project} next={next} />
    </>
  );
}
