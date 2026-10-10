import { SiteShell } from "@/components/layout/SiteShell";
import { JsonLd } from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { personJsonLd, websiteJsonLd } from "@/lib/seo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <>
      <JsonLd data={[personJsonLd(content), websiteJsonLd(content.profile.name, content.profile.role)]} />
      <SiteShell>{children}</SiteShell>
    </>
  );
}
