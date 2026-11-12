import { PageHero } from "@/components/layout/PageHero";
import { SkillsContent } from "@/components/skills/SkillsContent";
import { CTASection } from "@/components/home/CTASection";
import { JsonLd } from "@/components/JsonLd";
import {breadcrumbJsonLd} from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "Abdul Rafay Skills & Tech Stack",
    "Abdul Rafay's tech stack: React, Next.js, TypeScript, Node.js, Express, Python, FastAPI, OpenAI, MongoDB, MySQL, Tailwind CSS, ASP.NET, Shopify and WordPress.",
    "/skills",
  );
}

export default function SkillsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Skills", path: "/skills" }])} />
      <PageHero
        eyebrow="Skills"
        lines={["The stack behind", <span key="b" className="text-gradient">the work.</span>]}
        intro="Grouped exactly as on my CV — languages, frontend, backend, databases, e-commerce / CMS and developer tools."
      />
      <SkillsContent />
      <CTASection />
    </>
  );
}
