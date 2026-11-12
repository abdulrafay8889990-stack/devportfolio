import { PageTitle } from "@/components/dashboard/DashboardShell";
import { AwardsEditor } from "@/components/dashboard/editors/AwardsEditor";
import { readSection } from "@/lib/content";
import { awardsSchema } from "@/lib/schema";
import { requireAdmin } from "@/lib/credentials";

export default async function Page() {
  await requireAdmin();
  const data = await readSection("awards", { fresh: true }).catch(() => awardsSchema.parse({}));
  return (
    <>
      <PageTitle title="Awards" description="Competition wins and achievements shown on the home and About pages — with photos or certificates." />
      <AwardsEditor initial={data} />
    </>
  );
}
