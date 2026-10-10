import { PageTitle } from "@/components/dashboard/DashboardShell";
import { EducationEditor } from "@/components/dashboard/editors/EducationEditor";
import { readSection } from "@/lib/content";

export default async function Page() {
  const data = await readSection("education", { fresh: true });
  return (
    <>
      <PageTitle title="Education" description="Education history and core strengths." />
      <EducationEditor initial={data} />
    </>
  );
}
