import { PageTitle } from "@/components/dashboard/DashboardShell";
import { ExperienceEditor } from "@/components/dashboard/editors/ExperienceEditor";
import { readSection } from "@/lib/content";

export default async function Page() {
  const data = await readSection("experience", { fresh: true });
  return (
    <>
      <PageTitle title="Experience" description="Roles, responsibilities and technical highlights." />
      <ExperienceEditor initial={data} />
    </>
  );
}
