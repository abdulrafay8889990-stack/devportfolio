"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SkillGroup as Group } from "@/lib/schema";
import { useContent } from "@/components/ContentProvider";
import { TechMark } from "@/components/ui/Icons";
import { ARMark } from "@/components/ui/ARMark";
import { gsap } from "@/lib/motion/gsap";
import { useFinePointer, useReducedMotion } from "@/lib/motion/hooks";

const ease = [0.22, 1, 0.36, 1] as const;

/** Grouped card — the mobile view, and the detail panel for the selected category on desktop. */
export function SkillGroupCard({ group, index }: { group: Group; index: number }) {
  return (
    <article data-reveal className="rounded-[28px] border border-[rgba(20,20,23,0.08)] bg-white p-7 sm:p-8">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">{group.title}</h3>
        <span className="font-mono text-xs text-muted-dark">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <p className="mt-2 text-muted-dark">{group.blurb}</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {group.skills.map((s) => (
          <li key={s.name} className="flex items-center gap-2 rounded-full border border-[rgba(20,20,23,0.1)] bg-offwhite px-3.5 py-2 text-sm font-medium text-ink">
            <TechMark skill={s} className="size-4 text-plum-700" />
            {s.name}
          </li>
        ))}
      </ul>
    </article>
  );
}

/**
 * Desktop constellation: a central AR node with each category as a cluster on an orbit.
 * Choosing a category pulls its technologies forward and dims the rest.
 */
export function SkillsConstellation() {
  const skillGroups = useContent().skills.groups;
  const [active, setActive] = useState<string>((skillGroups[1] ?? skillGroups[0])?.id ?? "");
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();

  // Each category owns a label on the outer orbit. Its skills rest as faint dots beside that label,
  // and move into a ring around the centre when the category is selected.
  const layout = useMemo(() => {
    const n = skillGroups.length;
    const r2 = (v: number) => Math.round(v * 100) / 100; // stable SSR/CSR serialisation
    return skillGroups.map((g, i) => {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const cx = r2(50 + Math.cos(angle) * 37);
      const cy = r2(50 + Math.sin(angle) * 38);
      const count = g.skills.length;
      const skills = g.skills.map((s, j) => {
        const spread = (j - (count - 1) / 2) * 0.16;
        const home = { x: r2(50 + Math.cos(angle + spread) * 27), y: r2(50 + Math.sin(angle + spread) * 28) };
        const fa = (j / count) * Math.PI * 2 - Math.PI / 2 + (count % 2 ? 0 : Math.PI / count);
        const focus = { x: r2(50 + Math.cos(fa) * 24), y: r2(50 + Math.sin(fa) * 26) };
        return { s, home, focus };
      });
      return { g, cx, cy, skills };
    });
  }, [skillGroups]);

  // Gentle pointer parallax on the whole constellation.
  useEffect(() => {
    if (!fine || reduce || !stage.current || !layer.current) return;
    const el = stage.current;
    const xTo = gsap.quickTo(layer.current, "x", { duration: 1, ease: "power3.out" });
    const yTo = gsap.quickTo(layer.current, "y", { duration: 1, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo(((e.clientX - r.left) / r.width - 0.5) * -18);
      yTo(((e.clientY - r.top) / r.height - 0.5) * -14);
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, [fine, reduce]);

  const activeGroup = skillGroups.find((g) => g.id === active) ?? skillGroups[0];
  if (!activeGroup) return null;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-4">
        <div role="tablist" aria-label="Skill categories" aria-orientation="vertical" className="flex flex-col gap-1">
          {skillGroups.map((g) => {
            const on = g.id === active;
            return (
              <button
                key={g.id}
                role="tab"
                id={`tab-${g.id}`}
                aria-selected={on}
                aria-controls="skill-panel"
                type="button"
                onClick={() => setActive(g.id)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                  e.preventDefault();
                  const i = skillGroups.findIndex((x) => x.id === active);
                  const nextIndex = (i + (e.key === "ArrowDown" ? 1 : -1) + skillGroups.length) % skillGroups.length;
                  setActive(skillGroups[nextIndex].id);
                  document.getElementById(`tab-${skillGroups[nextIndex].id}`)?.focus();
                }}
                tabIndex={on ? 0 : -1}
                className={`relative flex items-center justify-between rounded-2xl px-5 py-4 text-left transition-colors duration-200 ${on ? "text-white" : "text-ink hover:bg-white"}`}
              >
                {on ? <motion.span layoutId="skill-tab" className="absolute inset-0 rounded-2xl bg-ink" transition={{ duration: 0.45, ease }} /> : null}
                <span className="relative text-lg font-semibold tracking-[-0.02em]">{g.title}</span>
                <span className={`relative font-mono text-xs ${on ? "text-lavender-300" : "text-muted-dark"}`}>{g.skills.length}</span>
              </button>
            );
          })}
        </div>
        <div id="skill-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="mt-6 rounded-[24px] border border-[rgba(20,20,23,0.08)] bg-white p-6">
          <p className="text-muted-dark">{activeGroup.blurb}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {activeGroup.skills.map((s) => (
              <li key={s.name} className="rounded-full bg-mist px-3 py-1.5 text-sm font-medium text-plum-900">
                {s.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div ref={stage} aria-hidden className="relative hidden aspect-[1.15] w-full overflow-hidden rounded-[36px] bg-ink lg:col-span-8 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,color-mix(in_srgb,var(--color-plum-700)_55%,transparent),transparent_60%)]" />
        <div className="absolute inset-0 grid-lines opacity-70" />
        <div ref={layer} className="absolute inset-0">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <ellipse cx="50" cy="50" rx="37" ry="38" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.15" />
            <ellipse cx="50" cy="50" rx="24" ry="26" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.15" strokeDasharray="0.6 0.8" />
            {layout.map(({ g, cx, cy, skills }) => {
              const on = g.id === active;
              return (
                <g key={g.id}>
                  <line x1="50" y1="50" x2={cx} y2={cy} strokeWidth={on ? 0.3 : 0.15} style={{ stroke: on ? "color-mix(in srgb, var(--color-plum-700) 68%, var(--color-lavender-300))" : "rgba(255,255,255,0.08)", transition: "stroke 0.5s" }} />
                  {on
                    ? skills.map(({ s, focus }) => (
                        <motion.line
                          key={s.name}
                          x1="50"
                          y1="50"
                          initial={{ x2: 50, y2: 50, opacity: 0 }}
                          animate={{ x2: focus.x, y2: focus.y, opacity: 1 }}
                          transition={{ duration: reduce ? 0 : 0.6, ease }}
                          className="stroke-lavender-300/45"
                          strokeWidth="0.15"
                        />
                      ))
                    : null}
                </g>
              );
            })}
          </svg>

          <div className="absolute top-1/2 left-1/2 grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[28px] bg-gradient-primary text-white shadow-[0_0_80px_color-mix(in_srgb,var(--color-plum-700)_48%,var(--color-lavender-300)_22%)]">
            <ARMark title="" className="h-8 w-auto" />
          </div>

          {layout.map(({ g, cx, cy, skills }) => {
            const on = g.id === active;
            return (
              <div key={g.id}>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setActive(g.id)}
                  className={`label absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-[10px] whitespace-nowrap transition-all duration-500 ${
                    on ? "bg-purple-500 text-white shadow-[0_0_30px_color-mix(in_srgb,var(--color-plum-700)_54%,var(--color-lavender-300)_26%)]" : "bg-white/10 text-white/60 hover:bg-white/20"
                  }`}
                  style={{ left: `${cx}%`, top: `${cy}%` }}
                >
                  {g.title}
                </button>
                {skills.map(({ s, home, focus }, j) => {
                  const pos = on ? focus : home;
                  return (
                    <motion.span
                      key={s.name}
                      className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full whitespace-nowrap ${
                        on ? "z-10 border border-lavender-300/50 bg-plum-900/90 px-3 py-1.5 text-[12px] font-medium text-white shadow-[0_10px_30px_-10px_color-mix(in_srgb,var(--color-plum-700)_61%,var(--color-lavender-300)_29%)]" : "size-1.5 bg-white/30"
                      }`}
                      initial={false}
                      animate={{ left: `${pos.x}%`, top: `${pos.y}%`, opacity: on ? 1 : 0.6, scale: 1 }}
                      transition={{ duration: reduce ? 0 : 0.7, ease, delay: on && !reduce ? j * 0.04 : 0 }}
                    >
                      {on ? (
                        <>
                          <TechMark skill={s} className="size-3.5" />
                          {s.name}
                        </>
                      ) : null}
                    </motion.span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
