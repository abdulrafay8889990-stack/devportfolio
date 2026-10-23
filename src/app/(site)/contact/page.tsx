import { ContactView } from "@/components/contact/ContactView";
import { JsonLd } from "@/components/JsonLd";
import {breadcrumbJsonLd} from "@/lib/seo";
import { metaFor } from "@/lib/page-meta";

export function generateMetadata() {
  return metaFor(
    "Contact Abdul Rafay",
    "Contact Abdul Rafay (Rafay Dev), a Full-Stack Web Developer in Karachi, for web applications, frontend interfaces, backend systems, APIs and digital products.",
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
