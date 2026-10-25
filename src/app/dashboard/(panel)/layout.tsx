import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { readSection } from "@/lib/content";
import { requireAdmin } from "@/lib/credentials";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const profile = await readSection("profile", { fresh: true });
  return <DashboardShell name={profile.name}>{children}</DashboardShell>;
}
