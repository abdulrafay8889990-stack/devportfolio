import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/projects/CaseStudy";
import { JsonLd } from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { nextProject, visibleProjects } from "@/lib/content-utils";
import { breadcrumbJsonLd, pageMetadata, SITE_URL } from "@/lib/seo";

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
  return pageMetadata({
    title: project.name,
    description: `${project.name} — ${project.overview || project.type}. A ${project.category.toLowerCase()} project by ${profile.name}.`,
    path: `/projects/${project.slug}`,
    name: profile.name,
  });
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { projects } = await getContent();
  const project = projects.find((p) => p.slug === slug);
  if (!project || project.hidden) notFound();
  const next = nextProject(projects, slug);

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
            "@type": "CreativeWork",
            "@id": `${SITE_URL}/projects/${project.slug}#project`,
            name: project.name,
            description: project.overview || project.type,
            url: `${SITE_URL}/projects/${project.slug}`,
            ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
            image: `${SITE_URL}${project.images.desktop.src}.webp`,
            creator: { "@id": `${SITE_URL}/#person` },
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
