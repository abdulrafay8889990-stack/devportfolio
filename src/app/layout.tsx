import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "lenis/dist/lenis.css";
import "./globals.css";
import { ContentProvider } from "@/components/ContentProvider";
import { getContent } from "@/lib/content";
import { getTheme, themeCss } from "@/lib/theme";
import { hasRepeatedWord, profileHighlights, SITE_URL } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const { profile } = content;
  const { projects: delivered } = profileHighlights(content);
  // No repeated words ("Abdul Rafay | Rafay Dev" was flagged as repetition); "Rafay Dev" stays in the
  // description, site name and Person schema alternateName.
  const city = profile.location?.split(",")[0]?.trim();
  const title =
    [city && `${profile.name} — ${profile.role} in ${city}`, `${profile.name} — ${profile.role}`].find(
      (t): t is string => !!t && t.length <= 60 && !hasRepeatedWord(t),
    ) ?? `${profile.name} — ${profile.role}`;
  // Kept under ~160 characters so search results show it untruncated: use the richest variant that fits.
  const where = profile.location ? ` in ${profile.location}` : "";
  const topAward = content.awards.awards[0];
  const award = topAward ? `${topAward.title} ${/1st|first/i.test(topAward.position) ? "winner" : topAward.position.toLowerCase()}` : "";
  const facts = [delivered && `${delivered} projects delivered`, award].filter(Boolean).join(", ");
  const description =
    [
      `${profile.name} (Rafay Dev), ${profile.role}${where}${facts ? ` — ${facts}` : ""}. React, Next.js, Node.js, Python & OpenAI.`,
      `${profile.name} (Rafay Dev), ${profile.role}${where}${facts ? ` — ${facts}` : ""}. MERN, Next.js, Python & OpenAI.`,
      `${profile.name} (Rafay Dev), ${profile.role}${where}${delivered ? ` — ${delivered} projects delivered` : ""}. MERN, Next.js, Python & OpenAI.`,
    ].find((d) => d.length <= 160) ?? `${profile.name} (Rafay Dev), ${profile.role}${where}.`;
  const verification = process.env.GOOGLE_SITE_VERIFICATION;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${profile.name}` },
    description,
    // Name and role variants people actually search for. (Google ranks on page content, titles and
    // links rather than this tag, but Bing and other engines still read it.)
    keywords: [
      profile.name,
      "Abdul Rafay",
      "Abdul Rafay developer",
      "Abdul Rafay web developer",
      "Abdul Rafay full stack developer",
      "Abdul Rafay MERN stack developer",
      "Abdul Rafay AI developer",
      "Abdul Rafay software engineer",
      "Abdul Rafay portfolio",
      "Abdul Rafay resume",
      "Abdul Rafay Karachi",
      "Abdul Rafay Pakistan",
      "Abdul Rafay Aptech",
      "Abdul Rafay FortDice",
      "Rafay Dev",
      "rafaydev",
      "Rafay developer",
      "Rafay web developer",
      "abdulrafaydeveloper",
      "Full-Stack MERN & AI Developer",
      "Full-Stack Developer Karachi",
      "MERN Stack Developer Karachi",
      "MERN Stack Developer Pakistan",
      "Web Developer Karachi",
      "Web Developer Pakistan",
      "Freelance Web Developer Karachi",
      "Hire Web Developer Pakistan",
      "Next.js Developer Pakistan",
      "React Developer Karachi",
      "Node.js Developer Karachi",
      "Python Developer Karachi",
      "AI Developer Karachi",
      "OpenAI Developer Pakistan",
      "AI Chatbot Developer",
      "SaaS MVP Developer",
      "Shopify Developer Karachi",
      "WordPress Developer Karachi",
      "ASP.NET Developer",
      "TechWiz 7 winner",
      "Interbatch 4.0 winner",
      "Aptech Scheme 33",
      "Google Maps lead scraper",
    ],
    applicationName: `Rafay Dev — ${profile.name} Portfolio`,
    authors: [{ name: profile.name, url: SITE_URL }],
    creator: profile.name,
    publisher: profile.name,
    category: "technology",
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      siteName: "Rafay Dev",
      title,
      description,
      locale: "en_PK",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${profile.name} — ${profile.role}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/twitter-image"] },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    ...(verification ? { verification: { google: verification } } : {}),
    other: { "geo.region": "PK-SD", "geo.placename": "Karachi" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#FAFAFA",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

// Runs before paint: enables JS-only hidden states and skips the loader on repeat visits.
// Also flags software-rendered browsers (no GPU) as html.lite, cached so the WebGL probe runs once.
// Phones and lite devices skip the intro loader so the hero is visible at once.
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('ar-loaded'))d.classList.add('ar-skip-loader')}catch(e){}try{var l=localStorage.getItem('ar-lite-v2');if(l===null){var g=document.createElement('canvas').getContext('webgl',{failIfMajorPerformanceCaveat:true});l=g?'0':'1';if(g){var x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}localStorage.setItem('ar-lite-v2',l)}if(l==='1')d.classList.add('lite')}catch(e){}try{if(d.classList.contains('lite')||matchMedia('(max-width: 767px)').matches)d.classList.add('ar-skip-loader')}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [content, theme] = await Promise.all([getContent(), getTheme()]);
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {/* Dashboard-driven theme: redefines the palette tokens, overriding globals.css defaults. */}
        <style id="ar-theme" dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
      </head>
      {/* Extensions (ColorZilla, Grammarly…) add attributes to <body> before hydration. */}
      <body className="min-h-dvh" suppressHydrationWarning>
        <ContentProvider value={content}>{children}</ContentProvider>
      </body>
    </html>
  );
}
