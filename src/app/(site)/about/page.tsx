import { PageHero } from "@/components/layout/PageHero";
import { StackMerge } from "@/components/about/StackMerge";
import { AboutContent } from "@/components/about/AboutContent";
import { CTASection } from "@/components/home/CTASection";
import { JsonLd } from "@/components/JsonLd";
import {breadcrumbJsonLd} from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "About",
    "About Abdul Rafay — a Full-Stack Web Developer in Karachi working across React, AngularJS, Node.js, Express, ASP.NET, MongoDB and MySQL, with a focus on clean, maintainable code.",
    "/about",
  );
}

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "About", path: "/about" }])} />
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
