"use client";

import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useRef, useState } from "react";
import { useContent } from "@/components/ContentProvider";
import { activeSocials } from "@/lib/content-utils";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { SocialIcon } from "@/components/ui/Icons";
import { ContactForm, type FormStatus } from "./ContactForm";
import { ContactNode } from "./ContactNode";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext, useReveal } from "@/lib/motion/hooks";

/** Social profiles as cards: icon, network, handle. */
export function SocialLinks() {
  const { profile } = useContent();
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {activeSocials(profile).map((s) => (
        <li key={s.url + s.label} data-reveal>
          <a
            href={s.url}
            target="_blank"
            rel="me noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-[rgba(20,20,23,0.08)] bg-white p-4 [--icon-bg:#fff] transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-plum-700/30 hover:shadow-[0_24px_50px_-30px_rgba(20,20,23,0.5)]"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mist text-plum-700 transition-colors duration-300 group-hover:bg-plum-700 group-hover:text-white group-hover:[--icon-bg:var(--color-plum-700)]">
              <SocialIcon platform={s.platform} className="size-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">{s.label}</span>
              <span className="block truncate text-sm text-muted-dark">{s.handle || s.url.replace(/^https?:\/\/(www\.)?/, "")}</span>
            </span>
            <ArrowUpRight aria-hidden className="size-4 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-plum-700" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ContactView() {
  const { profile, experience } = useContent();
  const [status, setStatus] = useState<FormStatus>("idle");
  const root = useRef<HTMLDivElement>(null);
  const current = experience.roles.find((r) => r.current);
  useReveal(root);

  useGsapContext(root, ({ motion }) => {
    const q = gsap.utils.selector(root.current);
    if (!motion) return;
    gsap.fromTo(q("[data-c-fade]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, delay: 0.5 });
    gsap.fromTo(q("[data-c-form]"), { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1, delay: 0.7 });
  });

  const details = [
    { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    ...(profile.showPhone && profile.phone ? [{ icon: Phone, label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s+/g, "")}` }] : []),
    ...(profile.location ? [{ icon: MapPin, label: "Location", value: profile.location }] : []),
    ...(current ? [{ icon: Clock, label: "Currently", value: `${current.role} at ${current.company}` }] : []),
  ];

  return (
    <div ref={root}>
      {/* Hero */}
      <section className="on-dark relative overflow-hidden bg-ink text-white">
        <div aria-hidden className="absolute inset-0 bg-gradient-hero" />
        <div aria-hidden className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_70%_30%,black_10%,transparent_70%)]" />
        <div className="container-x relative grid grid-cols-1 items-center gap-12 pt-36 pb-40 lg:grid-cols-12 lg:pt-44 lg:pb-56">
          <div className="lg:col-span-7">
            <div data-c-fade data-intro className="mb-8">
              <Eyebrow tone="dark">Contact</Eyebrow>
            </div>
            <MaskHeading
              as="h1"
              lines={["Let’s create", <span key="b" className="text-gradient">something useful.</span>]}
              trigger="load"
              delay={0.15}
              className="text-hero font-semibold"
            />
            <p data-c-fade data-intro className="mt-8 max-w-xl text-lg leading-relaxed text-white/65">
              Available for web applications, frontend experiences, backend systems and business-focused digital products.
              Tell me a little about what you have in mind.
            </p>
          </div>
          <div data-c-fade data-intro className="hidden lg:col-span-5 lg:block">
            <ContactNode status={status} />
          </div>
        </div>
      </section>

      {/* Form + details */}
      <section className="relative z-10 bg-offwhite pb-24 lg:pb-36">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <div data-c-form data-intro className="-mt-28 lg:col-span-7 lg:-mt-40">
            <div className="rounded-[32px] bg-white p-2 shadow-[0_50px_100px_-50px_rgba(20,20,23,0.55)]">
              <ContactForm onStatus={setStatus} />
            </div>
          </div>

          <aside className="space-y-10 lg:col-span-5 lg:pt-10">
            <div>
              <p data-reveal className="label text-plum-700">Direct</p>
              <ul className="mt-5 divide-y divide-[rgba(20,20,23,0.08)] rounded-[24px] border border-[rgba(20,20,23,0.08)] bg-white">
                {details.map((d) => {
                  const Icon = d.icon;
                  const inner = (
                    <>
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mist text-plum-700">
                        <Icon aria-hidden className="size-[18px]" strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs text-muted-dark">{d.label}</span>
                        <span className="block truncate font-medium text-ink">{d.value}</span>
                      </span>
                    </>
                  );
                  return (
                    <li key={d.label} data-reveal>
                      {"href" in d && d.href ? (
                        <a href={d.href} className="flex items-center gap-4 p-4 transition-colors hover:bg-offwhite">
                          {inner}
                        </a>
                      ) : (
                        <div className="flex items-center gap-4 p-4">{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
              {profile.availability ? (
                <p data-reveal className="mt-4 flex items-center gap-2.5 text-sm text-muted-dark">
                  <span aria-hidden className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-[#4fbf7f]/60" />
                    <span className="relative size-2 rounded-full bg-[#3aa86a]" />
                  </span>
                  {profile.availability}
                </p>
              ) : null}
            </div>

            <div>
              <p data-reveal className="label mb-5 text-plum-700">Elsewhere</p>
              <SocialLinks />
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
