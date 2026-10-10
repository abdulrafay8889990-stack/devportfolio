import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { redirect } from "next/navigation";
import { readSection } from "@/lib/content";
import { hasFreshSession } from "@/lib/credentials";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await hasFreshSession())) redirect("/dashboard/login");
  const profile = await readSection("profile", { fresh: true });
  return <DashboardShell name={profile.name}>{children}</DashboardShell>;
}
