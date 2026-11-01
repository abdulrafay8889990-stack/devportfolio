"use client";

import { useEffect, useRef, useState, type DependencyList, type RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "./gsap";

type MQConditions = { desktop: boolean; tablet: boolean; mobile: boolean; motion: boolean; reduce: boolean };

function subscribeMQ(query: string, cb: (matches: boolean) => void) {
  const mql = window.matchMedia(query);
  cb(mql.matches);
  const handler = (e: MediaQueryListEvent) => cb(e.matches);
  mql.addEventListener("change", handler);
  return () => mql.removeEventListener("change", handler);
}

/** True when the device paints in software or runs slowly (html.lite, set by the boot script / SmoothScroll). */
export const isLite = () => typeof document !== "undefined" && document.documentElement.classList.contains("lite");

/** True when the user asked the OS for reduced motion. SSR-safe (false on the server). */
export function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => subscribeMQ(MQ.reduce, setReduce), []);
  return reduce;
}

/** True for a precise hover-capable pointer (mouse / trackpad). */
export function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => subscribeMQ(MQ.finePointer, setFine), []);
  return fine;
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => subscribeMQ(query, setMatch), [query]);
  return match;
}

/**
 * The one way components author GSAP: a scoped useGSAP() context with gsap.matchMedia()
 * branches. Everything created inside is reverted automatically on unmount / dependency change.
 */
export function useGsapContext(
  scope: RefObject<HTMLElement | SVGElement | null>,
  setup: (conditions: MQConditions, mm: gsap.MatchMedia) => void | (() => void),
  deps: DependencyList = [],
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: MQ.desktop, tablet: MQ.tablet, mobile: MQ.mobile, motion: MQ.motion, reduce: MQ.reduce },
        (ctx) => setup(ctx.conditions as MQConditions, mm),
      );
      return () => mm.revert();
    },
    { scope, dependencies: [...deps], revertOnUpdate: true },
  );
}

/**
 * Batched section reveal: every `[data-reveal]` inside scope fades + rises once as it enters.
 * Items sharing a `[data-reveal-group]` parent stagger by ~90ms.
 */
export function useReveal(scope: RefObject<HTMLElement | null>, deps: DependencyList = []) {
  useGsapContext(
    scope,
    ({ motion }) => {
      const root = scope.current;
      if (!root) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      if (!motion) {
        gsap.set(items, { autoAlpha: 1, y: 0 });
        return;
      }
      gsap.set(items, { autoAlpha: 0, y: 28 });
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.09, overwrite: true }),
      });
    },
    deps,
  );
}

/** Scroll-linked vertical drift for `[data-parallax="<px>"]` children (desktop/tablet only). */
export function useParallax(scope: RefObject<HTMLElement | null>, deps: DependencyList = []) {
  useGsapContext(
    scope,
    ({ mobile, reduce }) => {
      if (mobile || reduce || !scope.current) return;
      gsap.utils.toArray<HTMLElement>("[data-parallax]", scope.current).forEach((el) => {
        const amount = Number(el.dataset.parallax) || 40;
        gsap.fromTo(
          el,
          { y: amount },
          { y: -amount, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    },
    deps,
  );
}

/** Reports 0→1 scroll progress for the whole document (or an element) without React re-renders. */
export function useScrollProgress(onProgress: (p: number) => void, target?: RefObject<HTMLElement | null>) {
  const cb = useRef(onProgress);
  cb.current = onProgress;
  useGSAP(() => {
    const st = ScrollTrigger.create({
      trigger: target?.current ?? document.documentElement,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => cb.current(self.progress),
    });
    return () => st.kill();
  });
}

/** Subtle magnetic pull (max ~3px) for buttons on fine pointers. */
export function useMagneticButton<T extends HTMLElement>(ref: RefObject<T | null>, strength = 3) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia(MQ.finePointer).matches || window.matchMedia(MQ.reduce).matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.3, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.3, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo(((e.clientX - r.left) / r.width - 0.5) * 2 * strength);
      yTo(((e.clientY - r.top) / r.height - 0.5) * 2 * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref, strength]);
}

/**
 * Project media reveal: `[data-project-media]` wipes open via clip-path, the image inside
 * (`[data-project-img]`) settles from 1.06 → 1, then `[data-project-text]` rises in.
 */
export function useProjectReveal(scope: RefObject<HTMLElement | null>, deps: DependencyList = []) {
  useGsapContext(
    scope,
    ({ motion, mobile }) => {
      const root = scope.current;
      if (!root || !motion) return;
      // Scroll-scrubbed tilt/zoom re-paints large panels every frame — skipped on slow devices.
      // Phones get a flatter version (scale only, no perspective tilt).
      const scrubbed = !isLite();
      gsap.utils.toArray<HTMLElement>("[data-project]", root).forEach((card) => {
        const media = card.querySelector<HTMLElement>("[data-project-media]");
        const image = card.querySelector<HTMLElement>("[data-project-img]");
        const text = card.querySelectorAll<HTMLElement>("[data-project-text]");
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 82%", once: true } });
        if (media) tl.fromTo(media, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95 });
        if (text.length) tl.fromTo(text, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.6 }, "-=0.45");
        if (scrubbed) {
          gsap.fromTo(
            card,
            mobile ? { scale: 0.94, transformOrigin: "50% 100%" } : { scale: 0.93, rotateX: 6, transformPerspective: 1200, transformOrigin: "50% 100%" },
            { scale: 1, rotateX: 0, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: mobile ? "top 70%" : "top 55%", scrub: 0.5 } },
          );
        }
        if (image && scrubbed) {
          gsap.fromTo(
            image,
            { scale: 1.06 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "center center", scrub: true } },
          );
        }
      });
    },
    deps,
  );
}
