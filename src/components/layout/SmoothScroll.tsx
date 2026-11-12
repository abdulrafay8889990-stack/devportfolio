"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/**
 * One Lenis instance driven by GSAP's ticker so ScrollTrigger and smooth scroll share a clock.
 * Disabled entirely for prefers-reduced-motion and lite mode (native scrolling, same ScrollTriggers):
 * interpolating scroll on a slow, software-rendered device feels laggy rather than smooth.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let instance: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    const start = () => {
      instance = new Lenis({ lerp: 0.16, wheelMultiplier: 1.05, smoothWheel: true, syncTouch: false });
      instance.on("scroll", ScrollTrigger.update);
      tick = (time: number) => instance?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(instance);
    };
    const stop = () => {
      if (tick) gsap.ticker.remove(tick);
      instance?.destroy();
      instance = null;
      setLenis(null);
    };

    const html = document.documentElement;
    if (!reduce.matches && !html.classList.contains("lite")) start();
    const onChange = () => (reduce.matches || html.classList.contains("lite") ? stop() : start());
    reduce.addEventListener("change", onChange);

    // Frame-rate probe: a device that can't hold ~30fps while idle switches to lite mode for good.
    let probe = 0;
    const probeTimer = window.setTimeout(() => {
      if (html.classList.contains("lite") || reduce.matches) return;
      const frames: number[] = [];
      let last = performance.now();
      const step = (t: number) => {
        frames.push(t - last);
        last = t;
        if (frames.length < 60) {
          probe = requestAnimationFrame(step);
          return;
        }
        const median = frames.sort((a, b) => a - b)[30];
        if (median > 34) {
          html.classList.add("lite");
          try {
            localStorage.setItem("ar-lite-v2", "1");
          } catch {}
          stop();
          ScrollTrigger.refresh();
        }
      };
      probe = requestAnimationFrame(step);
    }, 2500);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      window.clearTimeout(probeTimer);
      cancelAnimationFrame(probe);
      reduce.removeEventListener("change", onChange);
      window.removeEventListener("load", refresh);
      stop();
    };
  }, []);

  // Reset scroll on route change, then let the new page's triggers measure.
  useEffect(() => {
    if (window.location.hash) return;
    // The page template refreshes ScrollTrigger once its entry transition settles.
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
