import { Suspense } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { ProjectExplorer } from "@/components/projects/ProjectExplorer";
import { CTASection } from "@/components/home/CTASection";
import { Skeleton } from "@/components/ui/States";
import { JsonLd } from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { visibleProjects } from "@/lib/content-utils";
import { breadcrumbJsonLd, profileHighlights, SITE_URL } from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "Abdul Rafay Projects",
    (content) => {
      const { projects } = profileHighlights(content);
      return `${projects ? `${projects} projects delivered — ` : ""}selected work by Abdul Rafay (Rafay Dev): an ERP portal and mobile app, an event platform, e-commerce storefronts, SaaS tools and business websites.`;
    },
    "/projects",
  );
}

function GridSkeleton() {
  return (
    <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-6" aria-hidden>
      <Skeleton className="h-[460px] lg:col-span-4" />
      <Skeleton className="h-[460px] lg:col-span-2" />
      <Skeleton className="h-[460px] lg:col-span-2" />
      <Skeleton className="h-[460px] lg:col-span-4" />
    </div>
  );
}

export default async function ProjectsPage() {
  const content = await getContent();
  const projects = visibleProjects(content.projects);
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Work", path: "/projects" }]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/projects/${p.slug}`, name: p.name })),
          },
        ]}
      />
      <PageHero
        eyebrow="Work"
        lines={["Work that moved", <span key="b" className="text-gradient">from idea to interface.</span>]}
        intro={`${projects.length} projects — ERP and mobile apps, platforms, storefronts and business sites, shown with real screenshots and device photos.`}
      />
      <section aria-label="Projects" className="relative z-10 bg-offwhite py-16 lg:py-24">
        <div className="container-x">
          <Suspense fallback={<GridSkeleton />}>
            <ProjectExplorer />
          </Suspense>
        </div>
      </section>
      <CTASection title={["Need something", "like this built?"]} />
    </>
  );
}
