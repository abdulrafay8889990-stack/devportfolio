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

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
        <nav
          id="site-nav"
          aria-label="Primary"
          className={`on-dark pointer-events-auto mx-auto flex items-center justify-between gap-4 rounded-[20px] border transition-[max-width,padding,background-color,box-shadow,border-color] duration-500 ease-[var(--ease-premium)] ${
            compact
              ? "max-w-[1120px] border-white/[0.08] bg-[rgba(15,10,20,0.78)] shadow-[0_18px_50px_-20px_rgba(12,9,16,0.75)]"
              : "max-w-[1320px] border-white/10 bg-[rgba(15,10,20,0.45)]"
          } ${shrink ? "py-2 pr-2 pl-3" : compact ? "py-2.5 pr-2.5 pl-3.5" : "py-3 pr-3 pl-4 lg:py-3.5"}`}
          style={{ backdropFilter: "blur(12px) saturate(140%)", WebkitBackdropFilter: "blur(12px) saturate(140%)" }}
        >
          <TransitionLink href="/" className="flex items-center gap-3 rounded-xl text-white" aria-label={`${profile.name} — home`}>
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
                      active ? "text-white" : "text-white/60 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {active ? (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-purple-500 shadow-[0_0_12px_2px_rgba(145,83,156,0.8)]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                  </TransitionLink>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <LinkButton href="/resume" variant="light" size="sm" className="hidden sm:inline-flex" magnetic>
              View Resume
            </LinkButton>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="grid size-10 place-items-center rounded-full border border-white/12 text-white transition-colors hover:bg-white/[0.06] lg:hidden"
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
