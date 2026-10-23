import { PageTitle } from "@/components/dashboard/DashboardShell";
import { ThemeEditor } from "@/components/dashboard/ThemeEditor";
import { defaultTheme, readThemeFresh, themeFields } from "@/lib/theme";

export const dynamic = "force-dynamic";

export default async function AppearancePage() {
  const theme = await readThemeFresh();
  return (
    <>
      <PageTitle
        title="Appearance"
        description="Customise the site's colour theme. Pick your palette below, preview it live, then save — every page updates to match."
      />
      <ThemeEditor initial={theme} defaults={defaultTheme} fields={themeFields} />
    </>
  );
}
