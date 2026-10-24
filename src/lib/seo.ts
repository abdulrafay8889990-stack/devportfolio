import type { Metadata } from "next";
import type { SiteContent } from "./schema";
import { activeSocials, SITE_URL, statValue } from "./content-utils";

export { SITE_URL };

export function pageMetadata({
  title,
  description,
  path,
  name,
  ownImage = false,
}: {
  title: string;
  description: string;
  path: string;
  name: string;
  /** The route has its own opengraph-image/twitter-image files; don't set the site-wide ones over them. */
  ownImage?: boolean;
}): Metadata {
  const full = `${title} | ${name} · Rafay Dev`;
  if (ownImage) {
    return {
      title,
      description,
      alternates: { canonical: path },
      openGraph: { type: "website", url: path, title: full, description, siteName: "Rafay Dev", locale: "en_PK" },
      twitter: { card: "summary_large_image", title: full, description },
    };
  }
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title: full,
      description,
      siteName: "Rafay Dev",
      locale: "en_PK",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} — Full-Stack Web Developer` }],
    },
    twitter: { card: "summary_large_image", title: full, description, images: ["/twitter-image"] },
  };
}

/** Live headline numbers from the profile stats ("43+" projects, "1+" year), for descriptions. */
export function profileHighlights({ profile, projects }: Pick<SiteContent, "profile" | "projects">) {
  const value = (re: RegExp) => {
    const stat = profile.stats.find((s) => re.test(s.label));
    return stat ? statValue(stat.value, projects) : "";
  };
  return { projects: value(/project/i), years: value(/experience|year/i) };
}

export function personJsonLd({ profile, experience, education, skills }: SiteContent) {
  const current = experience.roles.find((r) => r.current);
  const identityProfiles = activeSocials(profile)
    .filter((social) => ["linkedin", "instagram", "github", "website"].includes(social.platform))
    .map((social) => social.url);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: profile.name,
    alternateName: ["Rafay Dev", "Rafay", "Rafy", "rafaydev", "Abdul Rafay Developer", "abdulrafaydeveloper"],
    identifier: "abdul-rafay",
    description: profile.summary,
    jobTitle: profile.role,
    url: SITE_URL,
    email: `mailto:${profile.email}`,
    ...(profile.phone ? { telephone: profile.phone } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "professional inquiries",
      email: profile.email,
      ...(profile.phone ? { telephone: profile.phone } : {}),
      availableLanguage: ["English", "Urdu"],
    },
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}${profile.photo.src}.jpg`,
      width: profile.photo.width,
      height: profile.photo.height,
    },
    mainEntityOfPage: { "@id": `${SITE_URL}/about#profile` },
    ...(profile.location ? { address: { "@type": "PostalAddress", addressLocality: "Karachi", addressRegion: "Sindh", addressCountry: "PK" } } : {}),
    sameAs: identityProfiles,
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
    alternateName: "Rafay Dev",
    description: `${name} (Rafay Dev) — ${role} portfolio, experience, skills and selected web development work.`,
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    inLanguage: "en-PK",
  };
}

export function profilePageJsonLd(name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/about#profile`,
    url: `${SITE_URL}/about`,
    name: `About ${name} — Rafay Dev`,
    description: `Professional profile of ${name}, also known as Rafay Dev, a Full-Stack Web Developer in Karachi, Pakistan.`,
    mainEntity: { "@id": `${SITE_URL}/#person` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    inLanguage: "en-PK",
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
