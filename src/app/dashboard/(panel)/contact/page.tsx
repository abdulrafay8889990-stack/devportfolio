import { PageTitle } from "@/components/dashboard/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/editors/ProfileEditor";
import { readSection } from "@/lib/content";
import { requireAdmin } from "@/lib/credentials";

export default async function Page() {
  await requireAdmin();
  const data = await readSection("profile", { fresh: true });
  return (
    <>
      <PageTitle title="Contact & social links" description="Email, phone number, location and every social link — add, remove, reorder or change icons." />
      <ProfileEditor initial={data} part="contact" />
    </>
  );
}
