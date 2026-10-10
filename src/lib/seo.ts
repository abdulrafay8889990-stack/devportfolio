import type { Metadata } from "next";
import type { SiteContent } from "./schema";
import { activeSocials, SITE_URL } from "./content-utils";

export { SITE_URL };

export function pageMetadata({ title, description, path, name }: { title: string; description: string; path: string; name: string }): Metadata {
  const full = `${title} — ${name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title: full, description, siteName: name, locale: "en_US" },
    twitter: { card: "summary_large_image", title: full, description },
  };
}

export function personJsonLd({ profile, experience, education, skills }: SiteContent) {
  const current = experience.roles.find((r) => r.current);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: profile.name,
    jobTitle: profile.role,
    url: SITE_URL,
    email: `mailto:${profile.email}`,
    image: `${SITE_URL}${profile.photo.src}.jpg`,
    ...(profile.location ? { address: { "@type": "PostalAddress", addressLocality: profile.location } } : {}),
    sameAs: activeSocials(profile).map((s) => s.url),
    ...(current ? { worksFor: { "@type": "Organization", name: current.company } } : {}),
    alumniOf: education.items.map((e) => ({ "@type": "EducationalOrganization", name: e.school })),
    knowsAbout: skills.groups.flatMap((g) => g.skills.map((s) => s.name)).slice(0, 30),
  };
}

export function websiteJsonLd(name: string, role: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: `${name} — ${role}`,
    author: { "@id": `${SITE_URL}/#person` },
    inLanguage: "en",
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
