import { PageTitle } from "@/components/dashboard/DashboardShell";
import { SkillsEditor } from "@/components/dashboard/editors/SkillsEditor";
import { readSection } from "@/lib/content";

export default async function Page() {
  const data = await readSection("skills", { fresh: true });
  return (
    <>
      <PageTitle title="Skills" description="Skill groups, icons and the home-page marquee." />
      <SkillsEditor initial={data} />
    </>
  );
}
