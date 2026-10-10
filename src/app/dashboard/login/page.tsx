import { LoginForm } from "@/components/dashboard/LoginForm";
import { adminConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return <LoginForm configured={adminConfigured()} />;
}
