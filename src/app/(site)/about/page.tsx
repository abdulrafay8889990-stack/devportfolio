import { PageHero } from "@/components/layout/PageHero";
import { StackMerge } from "@/components/about/StackMerge";
import { AboutContent } from "@/components/about/AboutContent";
import { CTASection } from "@/components/home/CTASection";
import { JsonLd } from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { breadcrumbJsonLd, profileHighlights, profilePageJsonLd } from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "About Abdul Rafay",
    (content) => {
      const { projects, years } = profileHighlights(content);
      const record = [projects && `${projects} projects delivered`, years && `${years} year of professional experience`].filter(Boolean).join(" and ");
      return `Meet Abdul Rafay, also known as Rafay Dev — a Full-Stack Web Developer in Karachi${record ? ` with ${record}` : ""}, working across React, Node.js, ASP.NET, APIs, MongoDB and MySQL.`;
    },
    "/about",
  );
}

export default async function AboutPage() {
  const { profile } = await getContent();
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([{ name: "About", path: "/about" }]), profilePageJsonLd(profile.name)]} />
      <PageHero
        eyebrow="About"
        lines={["I build software", "from both sides", <span key="c" className="text-gradient">of the stack.</span>]}
        intro="Full-Stack Web Developer based in Karachi, building responsive, scalable web applications — from interface to API to database."
      />
      <AboutContent />
      <StackMerge />
      <CTASection title={["Let’s work", "on something real."]} />
    </>
  );
}
