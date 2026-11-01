"use client";

import { useEffect, useRef } from "react";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { ScrollTrigger } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

type P = { x: number; y: number; vx: number; vy: number; r: number };

/**
 * Low-cost 2D network: drifting nodes, connections revealed by scroll (`reveal` 0→1).
 * Animates only while visible; static when reduced motion is requested.
 */
function NetworkCanvas({ reveal }: { reveal: React.RefObject<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const count = small ? 16 : 42;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const tint = getComputedStyle(c).getPropertyValue("--color-lavender-300").trim() || "#a1a1aa";
    let w = 0;
    let h = 0;
    let pts: P[] = [];
    let raf = 0;
    let running = false;

    const resize = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: count }, (_, i) => {
        const seed = Math.sin(i * 12.9898) * 43758.5453;
        const rnd = (k: number) => Math.abs(Math.sin(seed * k)) % 1;
        return { x: rnd(1.1) * w, y: rnd(2.3) * h, vx: (rnd(3.7) - 0.5) * 0.18, vy: (rnd(4.1) - 0.5) * 0.18, r: 1.2 + rnd(5.3) * 2 };
      });
    };

    const maxDist = small ? 120 : 170;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const k = reveal.current ?? 0;
      for (const p of pts) {
        if (!reduce) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = tint;
      ctx.fillStyle = tint;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i];
          const b = pts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > maxDist) continue;
          const alpha = (1 - d / maxDist) * 0.5 * k;
          if (alpha < 0.01) continue;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (const p of pts) {
        ctx.globalAlpha = 0.35 + 0.5 * k;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    const io = new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(draw);
    });
    io.observe(c);
    const ro = new ResizeObserver(() => {
      resize();
      if (!running) draw();
    });
    ro.observe(c);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [reveal]);

  return <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />;
}

/** Full-width dark statement section — the tonal break between light sections. */
export function Cinematic() {
  const root = useRef<HTMLElement>(null);
  const reveal = useRef(0);

  useGsapContext(root, ({ reduce }) => {
    if (reduce) {
      reveal.current = 1;
      return;
    }
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top 75%",
      end: "center center",
      scrub: true,
      onUpdate: (self) => (reveal.current = self.progress),
    });
    return () => st.kill();
  });

  return (
    <section ref={root} aria-labelledby="cine-title" className="on-dark relative z-10 overflow-hidden bg-ink text-white">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,color-mix(in_srgb,var(--color-plum-700)_45%,transparent),transparent_60%)]" />
      <NetworkCanvas reveal={reveal} />
      <div className="container-x relative flex min-h-[70svh] flex-col items-center justify-center py-24 text-center">
        <p className="label mb-10 text-lavender-300">A note on the work</p>
        <MaskHeading
          id="cine-title"
          lines={["Code is only useful", <span key="b" className="text-gradient">when it solves something.</span>]}
          className="text-[clamp(2.4rem,6.2vw,6rem)] leading-[1] font-semibold tracking-[-0.045em]"
          stagger={0.1}
        />
      </div>
    </section>
  );
}
