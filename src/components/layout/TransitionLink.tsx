"use client";

import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { gsap } from "@/lib/motion/gsap";

type Props = LinkProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>;

/**
 * Route "out" transition (fade + lift, purple sweep). Navigation starts immediately — the fade runs
 * in parallel, so the new page is never held back by the animation.
 */
export function playRouteOut(navigate: () => void) {
  const root = document.getElementById("page-root");
  const sweep = document.getElementById("route-sweep");
  // Lets WebGL scenes stop rendering immediately so the next page gets the GPU and main thread.
  window.dispatchEvent(new Event("route-out"));
  navigate();
  if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (sweep) {
    gsap.killTweensOf(sweep);
    gsap.fromTo(sweep, { scaleX: 0, transformOrigin: "0% 50%", autoAlpha: 1 }, { scaleX: 1, duration: 0.3, ease: "power2.inOut" });
  }
  gsap.to(root, { autoAlpha: 0.35, y: -6, duration: 0.16, ease: "power2.out" });
  // Fail-safe: never leave the page hidden if navigation is cancelled.
  window.setTimeout(() => {
    if (document.body.contains(root)) gsap.set(root, { clearProps: "opacity,visibility,transform" });
  }, 1500);
}

export const TransitionLink = forwardRef<HTMLAnchorElement, Props>(function TransitionLink(
  { href, onClick, children, ...rest },
  ref,
) {
  const router = useRouter();
  const pathname = usePathname();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;
    const target = typeof href === "string" ? href : href.pathname ?? "/";
    const isModified = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
    const external = /^(https?:|mailto:|tel:)/.test(target) || rest.target === "_blank";
    const samePath = target.split(/[?#]/)[0] === pathname;
    if (isModified || external || samePath) return;
    e.preventDefault();
    playRouteOut(() => router.push(target));
  }

  const prefetch = () => {
    const target = typeof href === "string" ? href : href.pathname;
    if (target && target.startsWith("/")) router.prefetch(target);
  };

  return (
    <Link ref={ref} href={href} onClick={handleClick} onMouseEnter={prefetch} onFocus={prefetch} {...rest}>
      {children}
    </Link>
  );
});
