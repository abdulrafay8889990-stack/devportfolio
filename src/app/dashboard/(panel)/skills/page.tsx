import { PageTitle } from "@/components/dashboard/DashboardShell";
import { SkillsEditor } from "@/components/dashboard/editors/SkillsEditor";
import { readSection } from "@/lib/content";
import { requireAdmin } from "@/lib/credentials";

export default async function Page() {
  await requireAdmin();
  const data = await readSection("skills", { fresh: true });
  return (
    <>
      <PageTitle title="Skills" description="Skill groups, icons and the home-page marquee." />
      <SkillsEditor initial={data} />
    </>
  );
}
