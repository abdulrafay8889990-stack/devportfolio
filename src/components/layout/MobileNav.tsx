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

  // Close a stale mobile dialog when the viewport crosses to desktop.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeAtDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) onClose();
    };
    desktop.addEventListener("change", closeAtDesktop);
    return () => desktop.removeEventListener("change", closeAtDesktop);
  }, [onClose]);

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
          className="on-dark fixed inset-0 z-[60] flex min-h-[100svh] flex-col overflow-x-hidden overflow-y-auto bg-plum-900 text-white lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: 0.35, ease }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 grid-lines-dark opacity-60" />
          <div aria-hidden className="pointer-events-none absolute -top-[30%] -right-[28%] size-[78vw] min-h-[520px] min-w-[520px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-plum-700)_17%,var(--color-lavender-300)_8%),transparent)]" />
          <div aria-hidden className="pointer-events-none absolute -bottom-[25%] -left-[35%] size-[72vw] min-h-[460px] min-w-[460px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-plum-700)_45%,transparent),transparent)]" />

          <div className="relative flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
            <span className="flex items-center gap-3">
              <ARLogo />
              <span className="font-semibold tracking-[-0.02em]">{profile.name}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="grid size-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:border-lavender-300/60 hover:bg-white/[0.09]"
            >
              <X aria-hidden className="size-5" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>

          <nav aria-label="Mobile" className="relative mt-10 px-5 sm:mt-12 sm:px-8">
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
                      className="group flex items-center justify-between gap-5 py-4 text-[clamp(2rem,8vw,3.2rem)] leading-none font-semibold tracking-[-0.045em]"
                    >
                      <span className={`transition-colors ${active ? "text-lavender-300" : "text-white/78 group-hover:text-white"}`}>{item.label}</span>
                      <span className={`font-mono text-xs ${active ? "text-lavender-300" : "text-white/35"}`}>0{i + 1}</span>
                    </TransitionLink>
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          <div className="relative mt-auto px-5 pt-10 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8">
            <a href={`mailto:${profile.email}`} className="break-all text-base text-lavender-300 underline-offset-4 hover:underline sm:text-lg">
              {profile.email}
            </a>
            <ul className="mt-6 flex flex-wrap gap-2">
              {activeSocials(profile).map((s) => (
                <li key={s.url + s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid size-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/75 [--icon-bg:var(--color-card-dark)] transition-colors hover:border-lavender-300/60 hover:text-lavender-300"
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
