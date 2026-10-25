import { PageTitle } from "@/components/dashboard/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/editors/ProfileEditor";
import { readSection } from "@/lib/content";
import { requireAdmin } from "@/lib/credentials";

export default async function Page() {
  await requireAdmin();
  const data = await readSection("profile", { fresh: true });
  return (
    <>
      <PageTitle title="Profile" description="Your name, role, summary and photo." />
      <ProfileEditor initial={data} part="identity" />
    </>
  );
}
