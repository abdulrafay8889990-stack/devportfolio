import { PageTitle } from "@/components/dashboard/DashboardShell";
import { ExperienceEditor } from "@/components/dashboard/editors/ExperienceEditor";
import { readSection } from "@/lib/content";
import { requireAdmin } from "@/lib/credentials";

export default async function Page() {
  await requireAdmin();
  const data = await readSection("experience", { fresh: true });
  return (
    <>
      <PageTitle title="Experience" description="Roles, responsibilities and technical highlights." />
      <ExperienceEditor initial={data} />
    </>
  );
}
