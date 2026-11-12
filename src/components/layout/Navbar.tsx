"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { navItems, isActive } from "@/lib/nav";
import { useContent } from "@/components/ContentProvider";
import { ARLogo } from "@/components/ui/ARMark";
import { LinkButton } from "@/components/ui/Button";
import { TransitionLink } from "./TransitionLink";
import { MobileNav } from "./MobileNav";

export function Navbar() {
  const { profile } = useContent();
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setCompact(y > 90);
      if (Math.abs(y - last) > 6) setDirection(y > last ? "down" : "up");
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const close = useCallback(() => setOpen(false), []);

  const shrink = compact && direction === "down";
  const darkTop = pathname === "/" && !compact;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
        <nav
          id="site-nav"
          aria-label="Primary"
          className={`pointer-events-auto mx-auto flex items-center justify-between gap-4 rounded-[20px] border lg:[-webkit-backdrop-filter:blur(12px)_saturate(140%)] lg:[backdrop-filter:blur(12px)_saturate(140%)] transition-[max-width,padding,background-color,box-shadow,border-color] duration-500 ease-[var(--ease-premium)] ${
            compact
              ? "max-w-[1120px] border-purple-500/20 bg-white/94 shadow-[0_18px_50px_-24px_rgba(20,20,23,0.24)]"
              : darkTop
                ? "max-w-[1320px] border-white/12 bg-plum-900/72 max-lg:bg-plum-900/90 shadow-[0_18px_50px_-26px_rgba(0,0,0,0.55)]"
                : "max-w-[1320px] border-purple-500/10 bg-white/78 max-lg:bg-white/95"
          } ${shrink ? "py-2 pr-2 pl-3" : compact ? "py-2.5 pr-2.5 pl-3.5" : "py-3 pr-3 pl-4 lg:py-3.5"}`}
        >
          <TransitionLink href="/" className={`flex items-center gap-3 rounded-xl ${darkTop ? "text-white" : "text-ink"}`} aria-label={`${profile.name} — home`}>
            <ARLogo className={`transition-transform duration-500 ${shrink ? "scale-90" : ""}`} />
            <span className="hidden text-[15px] font-semibold tracking-[-0.02em] sm:block">
              {profile.name}
            </span>
          </TransitionLink>

          <ul className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative block rounded-full px-4 py-2 text-[14px] transition-colors duration-200 ${
                      active ? `font-medium ${darkTop ? "text-white" : "text-purple-500"}` : darkTop ? "text-white/65 hover:text-white" : "text-ink/65 hover:text-ink"
                    }`}
                  >
                    {item.label}
                    {active ? (
                      <motion.span
                        layoutId="nav-active"
                        className={`absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full ${darkTop ? "bg-white" : "bg-accent"}`}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                  </TransitionLink>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <LinkButton href="/resume" variant={darkTop ? "light" : "plum"} size="sm" className="hidden sm:inline-flex" magnetic>
              View Resume
            </LinkButton>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className={`grid size-10 place-items-center rounded-full border transition-colors lg:hidden ${darkTop ? "border-white/18 text-white hover:border-purple-500/60 hover:bg-white/8" : "border-purple-500/20 text-ink hover:border-purple-500/45 hover:bg-mist"}`}
            >
              <span className="sr-only">Open menu</span>
              <span aria-hidden className="flex w-4 flex-col gap-[5px]">
                <span className="h-[1.5px] w-full rounded bg-current" />
                <span className="h-[1.5px] w-2/3 rounded bg-current" />
              </span>
            </button>
          </div>
        </nav>
      </header>
      <MobileNav open={open} onClose={close} returnFocusTo={menuButton} />
    </>
  );
}
