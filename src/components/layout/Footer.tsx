"use client";

import { navItems } from "@/lib/nav";
import { useContent } from "@/components/ContentProvider";
import { activeSocials } from "@/lib/content-utils";
import { SocialIcon } from "@/components/ui/Icons";
import { TransitionLink } from "./TransitionLink";

export function Footer() {
  const { profile } = useContent();
  const year = new Date().getFullYear();
  const socials = activeSocials(profile).filter((social) => social.platform !== "website");

  return (
    <footer className="on-dark bg-plum-900 text-white">
      <div className="relative isolate overflow-hidden border-t border-white/10 bg-gradient-to-b from-plum-900 via-surface to-plum-900">
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-40 [mask-image:linear-gradient(180deg,black,transparent_82%)]" />
        <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10rem] size-[34rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-plum-700)_15%,var(--color-lavender-300)_7%),transparent_68%)]" />

        <div className="container-x relative flex flex-col gap-14 pt-14 sm:gap-16 sm:pt-16">
          <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
            <nav aria-label="Footer">
              <ul className="space-y-2.5 sm:space-y-3">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <TransitionLink
                      href={item.href}
                      className="text-2xl font-medium tracking-[-0.02em] text-white/80 transition-colors hover:text-white sm:text-[1.75rem]"
                    >
                      {item.label}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-col items-start gap-6 sm:items-end">
              {socials.length ? (
                <div className="flex items-center gap-2.5">
                  {socials.map((social) => (
                    <a
                      key={social.url + social.label}
                      href={social.url}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={social.label}
                      className="grid size-10 place-items-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-lavender-300/60 hover:text-white"
                    >
                      <SocialIcon platform={social.platform} className="size-[18px]" />
                    </a>
                  ))}
                </div>
              ) : null}

              <div className="space-y-1.5 text-sm text-white/55 sm:text-right">
                <a href={`mailto:${profile.email}`} className="block transition-colors hover:text-white">
                  {profile.email}
                </a>
                {profile.showPhone && profile.phone ? (
                  <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`} className="block transition-colors hover:text-white">
                    {profile.phone}
                  </a>
                ) : null}
                {profile.location ? <p className="text-white/45">{profile.location}</p> : null}
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 text-xs text-white/40">
            <p>
              © {year} {profile.name}
              {profile.role ? ` — ${profile.role}` : ""}. All rights reserved.
            </p>
          </div>

          {/* Signature: the name across the full width. The soft glow behind it is a blurred copy on
              desktop only — a 34px blur over huge type is too heavy for phones and lite devices. */}
          <div className="relative flex translate-y-[9%] items-end justify-center select-none" aria-hidden>
            <span className="absolute inset-0 hidden items-end justify-center whitespace-nowrap text-[clamp(2.9rem,15.3vw,14rem)] leading-[0.82] font-semibold tracking-[-0.045em] text-lavender-300 opacity-45 blur-[34px] lg:flex [.lite_&]:hidden">
              {profile.name}
            </span>
            <span className="relative whitespace-nowrap bg-[radial-gradient(80%_135%_at_50%_118%,color-mix(in_srgb,var(--color-haze)_70%,white)_0%,color-mix(in_srgb,var(--color-haze)_75%,var(--color-lavender-300))_20%,var(--color-lavender-300)_40%,color-mix(in_srgb,var(--color-lavender-300)_60%,var(--color-plum-700))_64%,var(--color-plum-700)_84%)] bg-clip-text text-center text-[clamp(2.9rem,15.3vw,14rem)] leading-[0.82] font-semibold tracking-[-0.045em] text-transparent">
              {profile.name}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
