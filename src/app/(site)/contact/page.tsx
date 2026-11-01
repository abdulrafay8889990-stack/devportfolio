import { ContactView } from "@/components/contact/ContactView";
import { JsonLd } from "@/components/JsonLd";
import {breadcrumbJsonLd} from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "Contact Abdul Rafay",
    "Contact Abdul Rafay (Rafay Dev), a Full-Stack MERN & AI Developer in Karachi, for full-stack web apps, AI-powered features, SaaS products and MVPs — freelance or full-time remote.",
    "/contact",
  );
}

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Contact", path: "/contact" }])} />
      <ContactView />
    </>
  );
}
