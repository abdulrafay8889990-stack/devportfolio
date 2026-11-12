"use client";

import { Bot, BriefcaseBusiness, Globe2, Rocket, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import { useContent } from "@/components/ContentProvider";
import { LinkButton } from "@/components/ui/Button";
import { SocialIcon } from "@/components/ui/Icons";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { ScrollRevealText } from "@/components/ui/ScrollRevealText";
import { useReveal } from "@/lib/motion/hooks";

const pillars: { title: string; body: string; icon: LucideIcon }[] = [
  { title: "End-to-end delivery", body: "From design and development to deployment, one developer owns the whole build.", icon: Rocket },
  { title: "Business platforms", body: "Marketplaces, ERP portals and service platforms shaped around real workflows.", icon: BriefcaseBusiness },
  { title: "Custom AI agents", body: "AI features and workflow automation built on the OpenAI API.", icon: Bot },
  { title: "Remote-ready", body: "Available for freelance projects and full-time remote roles.", icon: Globe2 },
];

/** Conversion section placed directly before the closing contact panel. */
export function WhyWorkWithMe() {
  const { profile } = useContent();
  const whatsapp = profile.socials.find((s) => s.platform === "whatsapp" && s.url);
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="why-me" aria-labelledby="why-title" className="relative z-10 overflow-hidden border-y border-[rgba(20,20,23,0.08)] bg-mist">
      <div aria-hidden className="absolute inset-0 grid-lines-light opacity-70" />
      <div className="relative">
        <div className="container-x relative grid grid-cols-1 gap-10 py-16 sm:gap-12 sm:py-20 lg:grid-cols-12 lg:gap-16 lg:py-28">
          <div className="lg:col-span-6">
            <Eyebrow>Why me</Eyebrow>
            <MaskHeading id="why-title" lines={["Why Work With Me?"]} className="mt-6 text-display font-semibold text-ink" />
            <ScrollRevealText
              text="I don't just write code, I build business solutions. Whether you need a marketplace, a business platform, or a custom AI agent, I deliver end-to-end solutions from design to deployment."
              className="mt-6 max-w-xl text-[clamp(1.15rem,1.8vw,1.5rem)] sm:mt-8 leading-[1.5] tracking-[-0.015em] text-ink"
            />
            <p data-reveal className="mt-5 max-w-lg text-base leading-relaxed text-muted-dark sm:mt-6 sm:text-lg">
              I am available for freelance and full-time remote roles. Let&apos;s discuss your idea and turn it into a live product.
            </p>
            <div data-reveal className="mt-8 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap sm:mt-10">
              <LinkButton href="/contact" size="lg">
                Let&apos;s Talk
              </LinkButton>
              {whatsapp ? (
                <LinkButton href={whatsapp.url} external variant="ghost-light" size="lg" icon={<SocialIcon platform="whatsapp" className="size-4" />}>
                  WhatsApp
                </LinkButton>
              ) : null}
            </div>
          </div>

          <ul data-reveal-group className="grid grid-cols-1 gap-3 self-center sm:grid-cols-2 lg:col-span-6 lg:gap-4" aria-label="What you get">
            {pillars.map(({ title, body, icon: Icon }) => (
              <li
                key={title}
                data-reveal
                className="group flex gap-4 rounded-[24px] border border-[rgba(20,20,23,0.08)] bg-white p-5 transition-[translate,border-color,box-shadow] duration-300 ease-[var(--ease-premium)] hover:-translate-y-1 hover:border-plum-700/40 hover:shadow-[0_24px_50px_-34px_rgba(20,20,23,0.4)] sm:flex-col sm:p-6 xl:p-7"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-primary text-white transition-transform duration-300 group-hover:rotate-6">
                  <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="text-lg leading-tight font-semibold tracking-[-0.02em] text-ink">{title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-dark">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
