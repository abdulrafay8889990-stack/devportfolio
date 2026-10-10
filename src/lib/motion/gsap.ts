"use client";

// Registers GSAP plugins exactly once and exposes the shared motion tokens.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

let registered = false;
if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(ScrollTrigger, CustomEase, DrawSVGPlugin, useGSAP);
  CustomEase.create("premium", "0.22, 1, 0.36, 1");
  gsap.defaults({ ease: "premium", duration: 0.6 });
  // Optional elements (e.g. stack tags on projects without a stack) may legitimately be absent.
  gsap.config({ nullTargetWarn: false });
  ScrollTrigger.config({ ignoreMobileResize: true });
  // Exposed for the smoke test's trigger-leak check (scripts/smoke.mjs).
  (window as unknown as { __ScrollTrigger: typeof ScrollTrigger }).__ScrollTrigger = ScrollTrigger;
  registered = true;
}

/** Motion timing system (seconds). */
export const DUR = {
  micro: 0.15,
  button: 0.2,
  card: 0.26,
  content: 0.55,
  major: 0.8,
  route: 0.45,
} as const;

export const EASE = "premium";

/** Media-query conditions shared by every gsap.matchMedia() block. */
export const MQ = {
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  tablet: "(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;

export { gsap, ScrollTrigger, useGSAP };
