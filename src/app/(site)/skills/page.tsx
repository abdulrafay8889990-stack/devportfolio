import { PageHero } from "@/components/layout/PageHero";
import { SkillsContent } from "@/components/skills/SkillsContent";
import { CTASection } from "@/components/home/CTASection";
import { JsonLd } from "@/components/JsonLd";
import {breadcrumbJsonLd} from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "Abdul Rafay Skills & Tech Stack",
    "The tech stack Abdul Rafay works with: JavaScript, TypeScript, C#, SQL, React, AngularJS, Tailwind CSS, Node.js, Express, PHP, ASP.NET, .NET, MongoDB, MySQL, Firebase, Shopify, WordPress and Git.",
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
