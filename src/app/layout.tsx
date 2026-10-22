import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "lenis/dist/lenis.css";
import "./globals.css";
import { ContentProvider } from "@/components/ContentProvider";
import { getContent } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  const title = `${profile.name} — ${profile.role}`;
  const description = `${profile.name} is a ${profile.role}${profile.location ? ` in ${profile.location}` : ""} building responsive interfaces, reliable REST APIs and database-backed web applications.`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s — ${profile.name}` },
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name, url: SITE_URL }],
    creator: profile.name,
    alternates: { canonical: "/" },
    openGraph: { type: "website", url: "/", siteName: profile.name, title, description, locale: "en_US" },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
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
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('ar-loaded'))d.classList.add('ar-skip-loader')}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="min-h-dvh">
        <ContentProvider value={content}>{children}</ContentProvider>
      </body>
    </html>
  );
}
