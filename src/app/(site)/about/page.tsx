import { PageHero } from "@/components/layout/PageHero";
import { StackMerge } from "@/components/about/StackMerge";
import { AboutContent } from "@/components/about/AboutContent";
import { CTASection } from "@/components/home/CTASection";
import { Awards } from "@/components/home/Awards";
import { JsonLd } from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { breadcrumbJsonLd, profileHighlights, profilePageJsonLd } from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "About Abdul Rafay",
    (content) => {
      const { projects, years } = profileHighlights(content);
      const record = [projects && `${projects} projects`, years && `${years} year of experience`].filter(Boolean).join(", ");
      const top = content.awards.awards[0];
      const award = top ? ` ${top.title} winner.` : "";
      return `Meet Abdul Rafay (Rafay Dev), a Full-Stack MERN & AI Developer in Karachi${record ? ` — ${record}` : ""}.${award} React, Next.js, Node.js, Python and OpenAI.`;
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
        intro="Full-Stack MERN & AI Developer based in Karachi, building scalable, intelligent web applications — from interface to API to AI features and cloud deployment."
      />
      <AboutContent />
      <StackMerge />
      <Awards />
      <CTASection title={["Let’s work", "on something real."]} />
    </>
  );
}
