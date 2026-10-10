"use client";

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useRef } from "react";
import { navItems } from "@/lib/nav";
import { useContent } from "@/components/ContentProvider";
import { activeSocials } from "@/lib/content-utils";
import { ARLogo } from "@/components/ui/ARMark";
import { SocialIcon } from "@/components/ui/Icons";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";
import { TransitionLink } from "./TransitionLink";

/**
 * Footer: an oversized, wide-tracked name wordmark rising out of drifting purple mist,
 * followed by link columns. The wordmark letters lift into place as the footer scrolls in.
 */
export function Footer() {
  const { profile, experience } = useContent();
  const root = useRef<HTMLElement>(null);
  const year = new Date().getFullYear();
  const socials = activeSocials(profile).filter((s) => s.platform !== "website");
  const website = profile.socials.find((s) => s.platform === "website" && s.url);
  const current = experience.roles.find((r) => r.current);
  const letters = profile.name.toUpperCase().split("");

  // The drifting mist only animates while the footer is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-offscreen", !e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGsapContext(root, ({ motion, mobile }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion) return;
    gsap.fromTo(
      q("[data-fw-letter]"),
      { yPercent: 70, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        stagger: 0.04,
        ease: "none",
        scrollTrigger: { trigger: q("[data-fw]")[0], start: "top 95%", end: mobile ? "top 55%" : "top 35%", scrub: 0.6 },
      },
    );
    gsap.fromTo(
      q("[data-fw-mist]"),
      { yPercent: 18 },
      { yPercent: -6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } },
    );
  });

  return (
    <footer ref={root} className="on-dark relative overflow-hidden bg-ink text-white">
      {/* Wordmark stage */}
      <div data-fw className="relative isolate flex min-h-[clamp(240px,32vw,480px)] items-end justify-center overflow-hidden pb-[clamp(28px,4vw,64px)]">
        <div data-fw-mist aria-hidden className="absolute inset-[-10%_-5%] -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(65%_55%_at_50%_62%,rgba(173,143,193,0.55),transparent_72%)]" />
          <div className="footer-mist absolute inset-0 opacity-90" />
          <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-ink to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-ink to-transparent" />
        </div>
        <p
          aria-label={profile.name}
          className="relative flex w-full justify-center px-3 text-center font-semibold whitespace-nowrap text-white select-none [text-shadow:0_10px_60px_rgba(42,17,57,0.55)]"
          style={{ fontSize: "clamp(2.6rem, 10.2vw, 11rem)", letterSpacing: "0.06em", lineHeight: 1 }}
        >
          {letters.map((ch, i) => (
            <span key={i} data-fw-letter aria-hidden className={`inline-block ${ch === " " ? "w-[0.35em]" : ""}`}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </p>
      </div>

      {/* Columns */}
      <div className="container-x relative pb-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/10 pt-12 sm:gap-12 sm:pt-14 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-4">
            <div className="flex items-center gap-3">
              <ARLogo />
              <span className="text-lg font-semibold tracking-[-0.02em]">{profile.name}</span>
            </div>
            <p className="mt-5 max-w-sm leading-relaxed text-white/60">
              {profile.role}
              {current ? ` at ${current.company}` : ""}. Building responsive interfaces, reliable APIs and database-backed products.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-white/60">
              <a href={`mailto:${profile.email}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                <Mail aria-hidden className="size-4 text-lavender-300" />
                {profile.email}
              </a>
              {profile.location ? (
                <p className="flex items-center gap-2.5">
                  <MapPin aria-hidden className="size-4 text-lavender-300" />
                  {profile.location}
                </p>
              ) : null}
              {profile.showPhone && profile.phone ? (
                <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                  <Phone aria-hidden className="size-4 text-lavender-300" />
                  {profile.phone}
                </a>
              ) : null}
            </div>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-6">
            <p className="label mb-5 text-white/40">Pages</p>
            <ul className="space-y-3 text-sm">
              {navItems.map((item) => (
                <li key={item.href}>
                  <TransitionLink href={item.href} className="text-white/70 transition-colors hover:text-white">
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <p className="label mb-5 text-white/40">Explore</p>
            <ul className="space-y-3 text-sm">
              <li>
                <TransitionLink href="/resume" className="text-white/70 transition-colors hover:text-white">
                  Resume
                </TransitionLink>
              </li>
              <li>
                <TransitionLink href="/projects" className="text-white/70 transition-colors hover:text-white">
                  All projects
                </TransitionLink>
              </li>
              {profile.resumePdf ? (
                <li>
                  <a href={profile.resumePdf} download className="text-white/70 transition-colors hover:text-white">
                    Download CV (PDF)
                  </a>
                </li>
              ) : null}
              {website ? (
                <li>
                  <a href={website.url} target="_blank" rel="noopener noreferrer" className="text-white/70 transition-colors hover:text-white">
                    {website.handle || "Website"}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1 lg:col-span-3">
            <p className="label mb-5 text-white/40">Connect</p>
            <ul className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-1">
              {socials.map((s) => (
                <li key={s.url + s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-3 text-white/70 [--icon-bg:#0c0910] transition-colors hover:text-white"
                  >
                    <SocialIcon platform={s.platform} className="size-4" />
                    <span>{s.label}</span>
                    <ArrowUpRight aria-hidden className="size-3.5 opacity-0 transition-opacity group-hover:opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-7 text-sm text-white/55 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {profile.name}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <TransitionLink href="/contact" className="transition-colors hover:text-white">
              Contact
            </TransitionLink>
            <TransitionLink href="/resume" className="transition-colors hover:text-white">
              Resume
            </TransitionLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
