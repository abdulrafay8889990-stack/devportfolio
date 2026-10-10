import { PageHero } from "@/components/layout/PageHero";
import { ExperienceDetail } from "@/components/experience/ExperienceDetail";
import { CTASection } from "@/components/home/CTASection";
import { JsonLd } from "@/components/JsonLd";
import {breadcrumbJsonLd} from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "Experience",
    "Professional web development experience — roles, responsibilities and focus areas, as listed on my CV.",
    "/experience",
  );
}

export default function ExperiencePage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Experience", path: "/experience" }])} />
      <PageHero
        eyebrow="Experience"
        lines={["Building,", "learning,", <span key="c" className="text-gradient">shipping.</span>]}
        intro="Two web development roles in Karachi, building and supporting production web applications — alongside ongoing software engineering study."
      />
      <ExperienceDetail />
      <CTASection />
    </>
  );
}
