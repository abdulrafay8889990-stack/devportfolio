"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type MutableRefObject } from "react";
import type { HeroSceneState } from "./HeroScene";
import { useMediaQuery, useReducedMotion } from "@/lib/motion/hooks";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Static, zero-cost stand-in shown before WebGL is ready (and permanently without WebGL). */
export function SceneFallback({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden
      className={`absolute inset-0 grid place-items-center transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <div className="relative aspect-square w-[62%]">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(0,51,255,0.2),transparent_65%)]" />
        <svg viewBox="0 0 200 160" className="relative h-full w-full">
          <defs>
            <linearGradient id="fb-chrome" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#47365d" />
              <stop offset="0.5" stopColor="#10002b" />
              <stop offset="1" stopColor="#0600AB" />
            </linearGradient>
            <linearGradient id="fb-glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F7CEF8" />
              <stop offset="1" stopColor="#0033FF" />
            </linearGradient>
          </defs>
          <path d="M70 34 L28 80 L70 126" fill="none" stroke="url(#fb-chrome)" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M130 34 L172 80 L130 126" fill="none" stroke="url(#fb-glass)" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          <path d="M112 18 L88 142" stroke="#977DFF" strokeWidth="16" strokeLinecap="round" opacity="0.9" />
        </svg>
      </div>
    </div>
  );
}

export function HeroVisual({ state, active }: { state: MutableRefObject<HeroSceneState>; active: boolean }) {
  const [canRender, setCanRender] = useState(false);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const stop = () => setLeaving(true);
    window.addEventListener("route-out", stop);
    return () => window.removeEventListener("route-out", stop);
  }, []);
  const lite = useMediaQuery("(max-width: 767px)");

  // Defer WebGL until the visitor has stayed on the hero for a moment and the browser is idle —
  // a quick click to another page never pays for context creation and shader compilation.
  useEffect(() => {
    if (!supportsWebGL()) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idle = 0;
    const go = () => setCanRender(true);
    const t = window.setTimeout(() => {
      if (w.requestIdleCallback) idle = w.requestIdleCallback(go, { timeout: 600 });
      else go();
    }, 1100);
    return () => {
      window.clearTimeout(t);
      if (idle) w.cancelIdleCallback?.(idle);
    };
  }, []);

  return (
    <div className="absolute inset-0">
      <SceneFallback visible={!ready} />
      {canRender && !leaving ? (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <HeroScene state={state} lite={lite} reduce={reduce} active={active && !leaving} onReady={() => setReady(true)} />
        </div>
      ) : null}
    </div>
  );
}
