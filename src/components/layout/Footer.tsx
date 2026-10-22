"use client";

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { navItems } from "@/lib/nav";
import { useContent } from "@/components/ContentProvider";
import { activeSocials } from "@/lib/content-utils";
import { ARLogo } from "@/components/ui/ARMark";
import { SocialIcon } from "@/components/ui/Icons";
import { TransitionLink } from "./TransitionLink";

export function Footer() {
  const { profile, experience } = useContent();
  const year = new Date().getFullYear();
  const socials = activeSocials(profile).filter((social) => social.platform !== "website");
  const current = experience.roles.find((role) => role.current);

  return (
    <footer className="on-dark relative overflow-hidden bg-[#0C0910] text-white">
      <div aria-hidden className="absolute top-0 right-[-12rem] size-[36rem] rounded-full bg-[radial-gradient(circle,rgba(145,83,156,0.28),transparent_67%)]" />
      <div aria-hidden className="absolute bottom-[-18rem] left-[-10rem] size-[34rem] rounded-full bg-[radial-gradient(circle,rgba(86,40,104,0.38),transparent_68%)]" />

      <div className="container-x relative py-16 sm:py-20 lg:py-24">
        <div className="grid gap-9 border-b border-white/12 pb-14 lg:grid-cols-12 lg:items-end lg:pb-16">
          <div className="lg:col-span-8">
            <p className="label text-[#AD8FC1]">Have a project in mind?</p>
            <h2 className="mt-6 max-w-[12ch] text-[clamp(2.7rem,6.5vw,6.5rem)] leading-[0.92] font-semibold tracking-[-0.06em]">
              Let&apos;s build something useful.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <TransitionLink
              href="/contact"
              className="group inline-flex min-h-14 items-center gap-4 rounded-full bg-[#AD8FC1] px-7 font-semibold text-[#2A1139] transition-transform duration-200 hover:-translate-y-1 hover:bg-white"
            >
              Start a conversation
              <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </TransitionLink>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-14 sm:gap-x-12 lg:grid-cols-12 lg:py-16">
          <div className="col-span-2 lg:col-span-5">
            <div className="flex items-center gap-3">
              <ARLogo />
              <span className="text-lg font-semibold tracking-[-0.02em]">{profile.name}</span>
            </div>
            <p className="mt-5 max-w-md leading-7 text-white/65">
              {profile.role}{current ? ` at ${current.company}` : ""}. Building responsive interfaces, reliable APIs, and database-backed products.
            </p>
            <div className="mt-7 grid gap-3 text-sm text-white/68 sm:max-w-lg sm:grid-cols-2">
              <a href={`mailto:${profile.email}`} className="flex min-w-0 items-center gap-2.5 transition-colors hover:text-white">
                <Mail aria-hidden className="size-4 shrink-0 text-[#AD8FC1]" />
                <span className="truncate">{profile.email}</span>
              </a>
              {profile.location ? (
                <p className="flex items-center gap-2.5"><MapPin aria-hidden className="size-4 shrink-0 text-[#AD8FC1]" />{profile.location}</p>
              ) : null}
              {profile.showPhone && profile.phone ? (
                <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                  <Phone aria-hidden className="size-4 shrink-0 text-[#AD8FC1]" />{profile.phone}
                </a>
              ) : null}
            </div>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-7">
            <p className="label mb-5 text-white/40">Pages</p>
            <ul className="space-y-3 text-sm">
              {navItems.map((item) => (
                <li key={item.href}><TransitionLink href={item.href} className="text-white/68 transition-colors hover:text-[#AD8FC1]">{item.label}</TransitionLink></li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <p className="label mb-5 text-white/40">Explore</p>
            <ul className="space-y-3 text-sm">
              <li><TransitionLink href="/resume" className="text-white/68 transition-colors hover:text-[#AD8FC1]">Resume</TransitionLink></li>
              <li><TransitionLink href="/projects" className="text-white/68 transition-colors hover:text-[#AD8FC1]">All projects</TransitionLink></li>
              {profile.resumePdf ? <li><a href={profile.resumePdf} download className="text-white/68 transition-colors hover:text-[#AD8FC1]">Download CV</a></li> : null}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1 lg:col-span-2">
            <p className="label mb-5 text-white/40">Connect</p>
            <ul className="space-y-3 text-sm">
              {socials.map((social) => (
                <li key={social.url + social.label}>
                  <a href={social.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 text-white/68 transition-colors hover:text-white">
                    <SocialIcon platform={social.platform} className="size-4" />
                    <span>{social.label}</span>
                    <ArrowUpRight aria-hidden className="size-3.5 opacity-0 transition-opacity group-hover:opacity-70" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/12 pt-7 text-sm text-white/48 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {profile.name}. All rights reserved.</p>
          <p>Designed and developed in Karachi.</p>
        </div>
      </div>
    </footer>
  );
}
