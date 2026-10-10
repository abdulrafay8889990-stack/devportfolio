"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type RefObject } from "react";
import { X } from "lucide-react";
import { navItems, isActive } from "@/lib/nav";
import { useContent } from "@/components/ContentProvider";
import { activeSocials } from "@/lib/content-utils";
import { ARLogo } from "@/components/ui/ARMark";
import { SocialIcon } from "@/components/ui/Icons";
import { useLenis } from "./SmoothScroll";
import { TransitionLink } from "./TransitionLink";

const ease = [0.22, 1, 0.36, 1] as const;

/** Accessible full-screen menu: focus trap, Escape to close, scroll lock, focus restore. */
export function MobileNav({ open, onClose, returnFocusTo }: { open: boolean; onClose: () => void; returnFocusTo: RefObject<HTMLElement | null> }) {
  const { profile } = useContent();
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const lenis = useLenis();

  // Close on route change
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const trigger = returnFocusTo.current;
    const focusables = () =>
      Array.from(panel.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    requestAnimationFrame(() => focusables()[0]?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      trigger?.focus();
    };
  }, [open, onClose, lenis, returnFocusTo]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="menu"
          id="mobile-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="on-dark fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-ink text-white lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: 0.35, ease }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-hero opacity-90" />
          <div className="relative flex items-center justify-between px-5 pt-5">
            <span className="flex items-center gap-3">
              <ARLogo />
              <span className="font-semibold tracking-[-0.02em]">{profile.name}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="grid size-11 place-items-center rounded-full border border-white/15 transition-colors hover:bg-white/[0.06]"
            >
              <X aria-hidden className="size-5" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>

          <nav aria-label="Mobile" className="relative mt-12 px-5">
            <ul className="flex flex-col">
              {[...navItems, { href: "/resume", label: "Resume" } as const].map((item, i) => {
                const active = isActive(pathname, item.href);
                return (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + i * 0.045, duration: 0.5, ease }}
                    className="border-b border-white/10"
                  >
                    <TransitionLink
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className="flex items-center justify-between py-4 text-[34px] leading-none font-semibold tracking-[-0.04em]"
                    >
                      <span className={active ? "text-white" : "text-white/70"}>{item.label}</span>
                      <span className="font-mono text-xs text-white/35">0{i + 1}</span>
                    </TransitionLink>
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          <div className="relative mt-auto px-5 pt-10 pb-8">
            <a href={`mailto:${profile.email}`} className="text-lg text-lavender-300 underline-offset-4 hover:underline">
              {profile.email}
            </a>
            <ul className="mt-6 flex flex-wrap gap-2">
              {activeSocials(profile).map((s) => (
                <li key={s.url + s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid size-11 place-items-center rounded-full border border-white/12 text-white/80 [--icon-bg:#0c0910] hover:text-white"
                  >
                    <SocialIcon platform={s.platform} className="size-[18px]" />
                    <span className="sr-only">{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
