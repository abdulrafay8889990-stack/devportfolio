import type { Metadata } from "next";
import type { SiteContent } from "./schema";
import { activeSocials, SITE_URL, statValue } from "./content-utils";

export { SITE_URL };

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;

/** Shortens text to `max` characters on a word boundary, ending with an ellipsis. */
export function clampText(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:—–-]+$/, "")}…`;
}

/** True when a word appears twice (case-insensitive), e.g. "Abdul Rafay | Rafay Dev". */
export function hasRepeatedWord(text: string) {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(words).size !== words.length;
}

export function pageMetadata({
  title,
  description,
  path,
  name,
  role,
  shortTitle = title,
  ownImage = false,
}: {
  title: string;
  /** Owner's role ("Full-Stack MERN & AI Developer"), a suffix for titles that already name them. */
  role?: string;
  /** Used instead of `title` when even "title | name" is too long for search results. */
  shortTitle?: string;
  description: string;
  path: string;
  name: string;
  /** The route has its own opengraph-image/twitter-image files; don't set the site-wide ones over them. */
  ownImage?: boolean;
}): Metadata {
  // Search results cut titles at ~60 characters, and SEO checkers flag a word used twice ("About
  // Abdul Rafay | Abdul Rafay"): use the most complete variant that fits without repeating itself.
  const suffixes = [` | ${name} · Rafay Dev`, ` | ${name}`, ` | ${role ?? ""}`, " | Rafay Dev", ""].filter((s) => s !== " | ");
  const candidates = [title, shortTitle].flatMap((t) => suffixes.map((s) => `${t}${s}`));
  const fits = (t: string) => t.length <= TITLE_MAX;
  const best = candidates.find((t) => fits(t) && !hasRepeatedWord(t)) ?? candidates.find(fits) ?? shortTitle;
  const documentTitle = { absolute: best };
  const full = best;
  description = clampText(description, DESCRIPTION_MAX);
  if (ownImage) {
    return {
      title: documentTitle,
      description,
      alternates: { canonical: path },
      openGraph: { type: "website", url: path, title: full, description, siteName: "Rafay Dev", locale: "en_PK" },
      twitter: { card: "summary_large_image", title: full, description },
    };
  }
  return {
    title: documentTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title: full,
      description,
      siteName: "Rafay Dev",
      locale: "en_PK",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} — Full-Stack MERN & AI Developer` }],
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

/** "TechWiz 7 — 1st Place (Aptech Scheme 33)" style labels for schema.org `award`. */
export function awardLabels(awards: SiteContent["awards"]["awards"]) {
  return awards.map((a) => `${a.title}${a.position ? ` — ${a.position}` : ""}${a.organizer ? ` (${a.organizer})` : ""}${a.year ? `, ${a.year}` : ""}`);
}

export function personJsonLd({ profile, experience, education, skills, awards }: SiteContent) {
  const current = experience.roles.find((r) => r.current);
  const [givenName, ...rest] = profile.name.split(/\s+/);
  const skillNames = skills.groups.flatMap((g) => g.skills.map((s) => s.name));
  const identityProfiles = activeSocials(profile)
    .filter((social) => ["linkedin", "instagram", "github", "website"].includes(social.platform))
    .map((social) => social.url);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: profile.name,
    givenName,
    ...(rest.length ? { familyName: rest.join(" ") } : {}),
    alternateName: ["Rafay Dev", "Rafay", "Rafy", "rafaydev", "Abdul Rafay Developer", "Abdul Rafay Web Developer", "abdulrafaydeveloper"],
    identifier: "abdul-rafay",
    description: profile.summary,
    jobTitle: profile.role,
    hasOccupation: {
      "@type": "Occupation",
      name: profile.role,
      occupationLocation: { "@type": "City", name: "Karachi" },
      skills: skillNames.slice(0, 30).join(", "),
    },
    ...(awards.awards.length ? { award: awardLabels(awards.awards) } : {}),
    knowsLanguage: ["English", "Urdu"],
    nationality: { "@type": "Country", name: "Pakistan" },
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
    knowsAbout: skillNames.slice(0, 50),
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
    description: `Professional profile of ${name}, also known as Rafay Dev, a Full-Stack MERN & AI Developer in Karachi, Pakistan.`,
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
