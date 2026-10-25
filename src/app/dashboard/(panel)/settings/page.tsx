import { PageTitle } from "@/components/dashboard/DashboardShell";
import { SettingsPanel } from "@/components/dashboard/SettingsPanel";
import { smtpConfigured } from "@/lib/mailer";
import { storageMode } from "@/lib/storage";
import { readCredentials, requireAdmin } from "@/lib/credentials";

export default async function Settings() {
  await requireAdmin();
  const creds = await readCredentials();
  return (
    <>
      <PageTitle
        title="Settings"
        description="Email delivery, storage and access. Values come from environment variables (.env.local locally, your host's environment settings in production)."
      />
      <SettingsPanel
        smtp={{
          configured: smtpConfigured(),
          host: process.env.SMTP_HOST || "",
          port: process.env.SMTP_PORT || "587",
          user: process.env.SMTP_USER || "",
          to: process.env.CONTACT_TO || "",
        }}
        storage={{ mode: storageMode(), repo: process.env.GITHUB_REPO || "", branch: process.env.GITHUB_BRANCH || "main" }}
        password={creds ? { source: "dashboard", updatedAt: creds.updatedAt } : { source: "env" }}
      />
    </>
  );
}
