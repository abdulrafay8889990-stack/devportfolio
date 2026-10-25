import { PageTitle } from "@/components/dashboard/DashboardShell";
import { ProjectsEditor } from "@/components/dashboard/editors/ProjectsEditor";
import { readSection } from "@/lib/content";
import { requireAdmin } from "@/lib/credentials";

export default async function Page() {
  await requireAdmin();
  const data = await readSection("projects", { fresh: true });
  return (
    <>
      <PageTitle title="Projects" description="Add, edit, reorder and feature projects. Upload screenshots — they're converted to AVIF and WebP automatically." />
      <ProjectsEditor initial={data} />
    </>
  );
}
