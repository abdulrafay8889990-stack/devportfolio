"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AtSign, Briefcase, ExternalLink, Trophy, FileText, FolderKanban, GraduationCap, LayoutDashboard, LogOut, Palette, Settings, Sparkles, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { ARLogo } from "@/components/ui/ARMark";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  { href: "/dashboard/contact", label: "Contact & socials", icon: AtSign },
  { href: "/dashboard/resume", label: "Resume", icon: FileText },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/experience", label: "Experience", icon: Briefcase },
  { href: "/dashboard/skills", label: "Skills", icon: Sparkles },
  { href: "/dashboard/education", label: "Education", icon: GraduationCap },
  { href: "/dashboard/awards", label: "Awards", icon: Trophy },
  { href: "/dashboard/appearance", label: "Appearance", icon: Palette },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({ children, name }: { children: ReactNode; name: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/dashboard/login");
    router.refresh();
  }

  return (
    <div className="min-h-dvh bg-offwhite lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="on-dark sticky top-0 z-30 flex flex-col bg-ink text-white lg:h-dvh">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:py-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <ARLogo />
            <span className="leading-tight">
              <span className="block text-sm font-semibold">{name}</span>
              <span className="block text-xs text-white/50">Portfolio dashboard</span>
            </span>
          </Link>
        </div>
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible">
          {nav.map((item) => {
            const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"}`}
              >
                <Icon className={`size-4 ${active ? "text-lavender-300" : ""}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden space-y-1 border-t border-white/10 p-3 lg:block">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-white/60 hover:bg-white/5 hover:text-white">
            <ExternalLink className="size-4" /> View site
          </a>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-white/60 hover:bg-white/5 hover:text-white">
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex justify-end gap-2 px-5 pt-4 lg:hidden">
          <a href="/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-[rgba(20,20,23,0.12)] bg-white px-3 py-1.5 text-xs font-medium">
            View site
          </a>
          <button type="button" onClick={logout} className="rounded-lg border border-[rgba(20,20,23,0.12)] bg-white px-3 py-1.5 text-xs font-medium">
            Log out
          </button>
        </div>
        <main className="mx-auto max-w-5xl px-5 py-8 lg:px-10 lg:py-12">{children}</main>
      </div>
    </div>
  );
}

export function PageTitle({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-8">
      <h1 className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold tracking-[-0.035em] text-ink">{title}</h1>
      {description ? <p className="mt-2 max-w-2xl text-muted-dark">{description}</p> : null}
    </header>
  );
}
