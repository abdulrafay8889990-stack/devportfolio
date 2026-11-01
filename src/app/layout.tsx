import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "lenis/dist/lenis.css";
import "./globals.css";
import { ContentProvider } from "@/components/ContentProvider";
import { getContent } from "@/lib/content";
import { getTheme, themeCss } from "@/lib/theme";
import { profileHighlights, SITE_URL } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const { profile } = content;
  const { projects: delivered } = profileHighlights(content);
  const title = `${profile.name} | Rafay Dev — ${profile.role}`;
  // Kept under ~160 characters so search results show it untruncated.
  const description = `${profile.name} (Rafay Dev), ${profile.role}${profile.location ? ` in ${profile.location}` : ""}${delivered ? ` — ${delivered} projects delivered` : ""}. MERN, Next.js, Nest.js, Python and the OpenAI API.`;
  const verification = process.env.GOOGLE_SITE_VERIFICATION;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${profile.name} · Rafay Dev` },
    description,
    keywords: [
      profile.name,
      "Abdul Rafay",
      "Rafay",
      "Rafy",
      "Rafay Dev",
      "rafaydev",
      "abdulrafaydeveloper",
      "Abdul Rafay developer",
      "Abdul Rafay web developer",
      "Full-Stack MERN & AI Developer",
      "MERN Stack Developer",
      "AI Developer",
      "AI Developer Karachi",
      "Full-Stack Developer Karachi",
      "Next.js Developer",
      "Nest.js Developer",
      "Python Developer",
      "OpenAI Developer",
      "React Developer Karachi",
      "Node.js Developer",
      "ASP.NET Developer",
      "Web Developer Karachi",
      "Web Developer Pakistan",
      "Abdul Rafay portfolio",
      "Abdul Rafay Karachi",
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
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('ar-loaded'))d.classList.add('ar-skip-loader')}catch(e){}try{var l=localStorage.getItem('ar-lite');if(l===null){var g=document.createElement('canvas').getContext('webgl',{failIfMajorPerformanceCaveat:true});l=g?'0':'1';if(g){var x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}localStorage.setItem('ar-lite',l)}if(l==='1')d.classList.add('lite')}catch(e){}})();`;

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
