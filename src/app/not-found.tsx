import type { Metadata } from "next";
import { NotFoundScene } from "@/components/notfound/NotFoundScene";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata: Metadata = {
  title: "Route not found",
  description: "This route was never deployed.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundScene />
    </SiteShell>
  );
}
