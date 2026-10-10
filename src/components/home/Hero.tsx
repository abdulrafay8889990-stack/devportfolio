"use client";

import { useRef, useState } from "react";
import { siReact, siNodedotjs, siMongodb, siGsap } from "simple-icons";
import { HeroVisual } from "@/components/three/HeroVisual";
import type { HeroSceneState } from "@/components/three/HeroScene";
import { LinkButton } from "@/components/ui/Button";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { useGsapContext } from "@/lib/motion/hooks";

const floatingCards = [
  { label: "Frontend", value: "React + TypeScript", icon: siReact.path, pos: "left-[2%] top-[14%]", depth: 14, spread: [-60, -30], mobile: true },
  { label: "Backend", value: "Node + Express", icon: siNodedotjs.path, pos: "right-[0%] top-[30%]", depth: 9, spread: [70, -20], mobile: true },
  { label: "Database", value: "MongoDB + MySQL", icon: siMongodb.path, pos: "left-[6%] bottom-[16%]", depth: 11, spread: [-70, 40], mobile: false },
  { label: "Motion", value: "GSAP", icon: siGsap.path, pos: "right-[8%] bottom-[8%]", depth: 8, spread: [60, 50], mobile: false },
];

const capabilities = [
  ["Full-Stack", "Web Development"],
  ["Frontend &", "Backend Systems"],
  ["REST API", "Integration"],
  ["Responsive", "Interfaces"],
];

function FloatingCard({ label, value, icon, className = "" }: { label: string; value: string; icon: string; className?: string }) {
  return (
    <div className={`flex items-center gap-3 border border-white/10 bg-[rgba(21,16,26,0.86)] rounded-2xl py-2.5 pr-4 pl-2.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] ${className}`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-primary text-white">
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
          <path d={icon} />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="label block text-[10px] text-white/50">{label}</span>
        <span className="mt-1 block text-[14px] font-medium text-white">{value}</span>
      </span>
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const scene = useRef<HeroSceneState>({ intro: 0, ribbon: 0, scroll: 0, px: 0, py: 0 });
  const [active, setActive] = useState(true);

  useGsapContext(root, ({ desktop, tablet, mobile, reduce }) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const s = scene.current;

    if (reduce) {
      s.intro = 1;
      s.ribbon = 1;
      gsap.set(q("[data-intro], [data-hero-visual], [data-hero-card]"), { autoAlpha: 1 });
      gsap.set(q(".mask-line > span"), { yPercent: 0, y: 0 });
      return;
    }

    // ---- Load sequence (offset by the first-visit loader) ----
    const loaderDelay = document.documentElement.classList.contains("ar-skip-loader") ? 0 : 0.7;
    const nav = document.getElementById("site-nav");
    const fast = mobile ? 0.7 : 0.85; // compressed entrance (shorter still on phones)
    const tl = gsap.timeline({ delay: loaderDelay, defaults: { ease: "premium" } });
    tl.fromTo(q("[data-hero-bg]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0)
      .fromTo(q("[data-hero-ambient]"), { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 1.6 }, 0.15 * fast);
    if (nav) tl.fromTo(nav, { y: -22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, clearProps: "transform" }, 0.3 * fast);
    tl.fromTo(q("[data-hero-label]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.5 * fast);
    q("#hero-title .mask-line > span").forEach((line, i) => {
      tl.fromTo(line, { yPercent: 110, y: 0 }, { yPercent: 0, duration: 0.95 }, [0.7, 0.88, 1.05][i] * fast);
    });
    tl.fromTo(q("[data-hero-desc]"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 1.2 * fast)
      .fromTo(q("[data-hero-cta]"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 1.35 * fast)
      .fromTo(q("[data-hero-visual]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, 1.5 * fast)
      .to(s, { intro: 1, duration: 1.1 }, 1.55 * fast)
      .to(s, { ribbon: 1, duration: 1.4, ease: "power2.inOut" }, 1.8 * fast)
      .fromTo(q("[data-hero-card]"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 2.0 * fast)
      .fromTo(q("[data-hero-caps]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 2.15 * fast);

    // ---- Pointer: 3D tilt, card depth parallax, cursor glow (desktop only) ----
    if (desktop) {
      const glow = q("[data-hero-glow]")[0];
      const glowX = gsap.quickTo(glow, "x", { duration: 1.1, ease: "power3.out" });
      const glowY = gsap.quickTo(glow, "y", { duration: 1.1, ease: "power3.out" });
      const cards = q("[data-hero-card-inner]").map((card) => ({
        depth: Number(card.dataset.depth) || 10,
        x: gsap.quickTo(card, "x", { duration: 0.9, ease: "power3.out" }),
        y: gsap.quickTo(card, "y", { duration: 0.9, ease: "power3.out" }),
      }));
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        s.px = nx;
        s.py = ny;
        glowX(nx * 120);
        glowY(ny * 80);
        cards.forEach((c) => {
          c.x(-nx * c.depth);
          c.y(-ny * c.depth);
        });
      };
      el.addEventListener("pointermove", onMove);

      // ---- Scroll: pinned hero; About slides over it from underneath ----
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          pin: true,
          pinSpacing: false,
          scrub: 0.6,
          onUpdate: (self) => (s.scroll = self.progress),
        },
        defaults: { ease: "none" },
      });
      scrollTl
        .to(q("[data-hero-copy]"), { y: -70 }, 0)
        .fromTo(q("[data-hero-cta-scroll]"), { opacity: 1 }, { opacity: 0.7 }, 0)
        .to(q("[data-hero-visual-wrap]"), { xPercent: -28, scale: 1.08 }, 0)
        .to(q("[data-hero-lighten]"), { opacity: 1 }, 0.1);
      q("[data-hero-card-spread]").forEach((card) => {
        const [x, y] = (card.dataset.spread ?? "0,0").split(",").map(Number);
        scrollTl.fromTo(card, { x: 0, y: 0 }, { x, y }, 0);
      });

      return () => el.removeEventListener("pointermove", onMove);
    }

    // Tablet / mobile: no pin, a short drift + fade only.
    if (tablet || mobile) {
      gsap.to(q("[data-hero-copy]"), {
        y: -30,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true, onUpdate: (self) => (s.scroll = self.progress) },
      });
    }
  });

  // Pause WebGL once the hero has fully scrolled away.
  useGsapContext(root, () => {
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom top",
      onLeave: () => setActive(false),
      onEnterBack: () => setActive(true),
    });
    return () => st.kill();
  });

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="on-dark relative z-0 min-h-[100svh] overflow-hidden bg-ink text-white"
    >
      <div data-hero-bg className="absolute inset-0 bg-gradient-hero" aria-hidden />
      <div
        aria-hidden
        className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_60%_40%,black_10%,transparent_70%)]"
      />
      <div
        data-hero-ambient
        data-intro
        aria-hidden
        className="absolute top-[12%] right-[-8%] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle,rgba(145,83,156,0.45),rgba(86,40,104,0.15)_45%,transparent_70%)]"
      />
      <div
        data-hero-glow
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-[62%] hidden h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(173,143,193,0.22),transparent_65%)] lg:block"
      />
      <div
        data-hero-lighten
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(63,43,96,0.55)_0%,rgba(145,83,156,0.55)_55%,rgba(226,213,232,0.9)_100%)] opacity-0"
      />

      <div className="container-x relative z-10 grid min-h-[100svh] grid-cols-1 content-center gap-10 pt-28 pb-10 lg:grid-cols-12 lg:gap-6 lg:pt-32 lg:pb-36">
        <div data-hero-copy className="relative z-10 lg:col-span-7">
          <p data-hero-label data-intro className="label mb-7 inline-flex items-center gap-2.5 text-lavender-300">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-purple-500/60" />
              <span className="relative size-2 rounded-full bg-purple-500" />
            </span>
            Full-Stack Web Developer
          </p>
          <h1 id="hero-title" data-mask className="text-hero font-semibold">
            <span className="mask-line"><span>Building digital</span></span>
            <span className="mask-line"><span>experiences that</span></span>
            <span className="mask-line"><span className="text-gradient">feel alive.</span></span>
          </h1>
          <p data-hero-desc data-intro className="mt-7 max-w-[30rem] text-lg leading-relaxed text-white/65">
            Full-Stack Developer focused on scalable applications, polished interfaces and reliable backend systems.
          </p>
          {/* Outer wrapper owns the scroll fade; inner owns the intro — never the same property on one node. */}
          <div data-hero-cta-scroll className="mt-9">
          <div data-hero-cta data-intro className="flex flex-wrap items-center gap-3">
            <LinkButton href="/projects" variant="plum" size="lg">
              Explore My Work
            </LinkButton>
            <LinkButton href="/about" variant="ghost-dark" size="lg" icon="none">
              About Me
            </LinkButton>
            <TransitionLink
              href="/resume"
              className="ml-1 inline-flex items-center gap-2 px-2 py-2 text-sm text-white/55 underline decoration-white/20 underline-offset-[6px] transition-colors hover:text-white hover:decoration-white/60"
            >
              View Resume
            </TransitionLink>
          </div>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <div
            data-hero-visual-wrap
            className="relative mx-auto aspect-square w-full max-w-[560px] lg:absolute lg:top-1/2 lg:right-[-8%] lg:w-[150%] lg:max-w-[760px] lg:-translate-y-1/2"
          >
            <div data-hero-visual data-intro className="absolute inset-0">
              <HeroVisual state={scene} active={active} />
            </div>
            {floatingCards.map((c) => (
              <div
                key={c.label}
                data-hero-card
                data-intro
                className={`absolute hidden lg:block ${c.pos}`}
              >
                <div data-hero-card-spread data-spread={c.spread.join(",")}>
                  <div data-hero-card-inner data-depth={c.depth}>
                    <FloatingCard label={c.label} value={c.value} icon={c.icon} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Mobile / tablet: two in-flow cards under the visual */}
          <div className="mt-4 grid grid-cols-2 gap-3 lg:hidden">
            {floatingCards
              .filter((c) => c.mobile)
              .map((c) => (
                <div key={c.label} data-hero-card data-intro>
                  <FloatingCard label={c.label} value={c.value} icon={c.icon} className="h-full" />
                </div>
              ))}
          </div>
        </div>
      </div>

      <div data-hero-caps data-intro className="relative z-10 lg:absolute lg:inset-x-0 lg:bottom-8">
        <ul className="container-x grid grid-cols-2 gap-x-6 gap-y-6 pb-12 sm:grid-cols-4 lg:pb-0">
          {capabilities.map(([a, b]) => (
            <li key={a} className="border-l border-white/12 pl-4">
              <span className="block text-[15px] font-medium text-white">{a}</span>
              <span className="block text-[15px] text-white/50">{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
