import { redirect } from "next/navigation";
import { LoginForm } from "@/components/dashboard/LoginForm";
import { adminConfigured } from "@/lib/auth";
import { hasFreshSession } from "@/lib/credentials";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  // Already signed in — don't show the form again.
  if (adminConfigured() && (await hasFreshSession())) redirect("/dashboard");
  return <LoginForm configured={adminConfigured()} />;
}
