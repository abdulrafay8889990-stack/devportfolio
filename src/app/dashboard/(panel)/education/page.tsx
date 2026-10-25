import { PageTitle } from "@/components/dashboard/DashboardShell";
import { EducationEditor } from "@/components/dashboard/editors/EducationEditor";
import { readSection } from "@/lib/content";
import { requireAdmin } from "@/lib/credentials";

export default async function Page() {
  await requireAdmin();
  const data = await readSection("education", { fresh: true });
  return (
    <>
      <PageTitle title="Education" description="Education history and core strengths." />
      <EducationEditor initial={data} />
    </>
  );
}
