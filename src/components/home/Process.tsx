"use client";

import { ArrowUpRight, Check, Monitor, Smartphone, Tablet } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Eyebrow, SectionHeading } from "@/components/ui/SectionHeading";
import { MaskHeading } from "@/components/ui/MaskHeading";
import { gsap } from "@/lib/motion/gsap";
import { useGsapContext, useReveal } from "@/lib/motion/hooks";

/*
 * Illustrations are built from markup (not bitmaps) so they stay crisp and pick up the
 * dashboard theme through the colour tokens. Compact scenes feed the mobile cards; the
 * full "shots" fill the desktop preview window.
 */

const card = "rounded-xl bg-white shadow-[0_1px_0_rgba(20,20,23,0.06)]";

function Understand() {
  return (
    <div className="flex h-full flex-col justify-center gap-2.5 px-5">
      <span className={`max-w-[78%] self-start rounded-bl-md px-3.5 py-2 text-xs text-ink ${card}`}>What should the product do?</span>
      <span className="max-w-[78%] self-end rounded-xl rounded-br-md bg-purple-500 px-3.5 py-2 text-xs text-white">Let customers book and pay online.</span>
      <span className={`flex gap-1 self-start px-3.5 py-2.5 ${card}`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-pulse rounded-full bg-muted-dark/60" style={{ animationDelay: `${i * 160}ms` }} />
        ))}
      </span>
    </div>
  );
}

function Plan() {
  const cols: [string, number[]][] = [
    ["To do", [70, 50]],
    ["Doing", [85]],
    ["Done", [60, 75, 40]],
  ];
  return (
    <div className="grid h-full grid-cols-3 gap-2.5 px-5 py-5">
      {cols.map(([name, cards], c) => (
        <div key={name} className="flex flex-col gap-1.5 rounded-xl bg-white/70 p-2">
          <span className="font-mono text-[9px] tracking-wide text-muted-dark uppercase">{name}</span>
          {cards.map((w, i) => (
            <span key={i} className={`flex h-6 items-center rounded-md px-1.5 shadow-[0_1px_0_rgba(20,20,23,0.06)] ${c === 1 ? "bg-purple-500" : "bg-white"}`}>
              <span className={`h-1 rounded-full ${c === 1 ? "bg-white/60" : "bg-ink/20"}`} style={{ width: `${w}%` }} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function Design() {
  return (
    <div className="flex h-full items-center justify-center px-5">
      <div className="w-full overflow-hidden rounded-xl bg-white shadow-[0_10px_30px_-18px_rgba(20,20,23,0.5)]">
        <div className="flex items-center gap-1 border-b border-ink/8 px-2.5 py-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-ink/15" />
          ))}
        </div>
        <div className="space-y-2 p-3">
          <span className="block h-2 w-1/2 rounded-full bg-purple-500" />
          <span className="block h-1.5 w-3/4 rounded-full bg-ink/15" />
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="block h-8 rounded-md border border-dashed border-ink/20 bg-mist" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Develop() {
  return (
    <div className="flex h-full items-center px-5">
      <pre className="w-full overflow-hidden rounded-xl bg-plum-900 p-3.5 font-mono text-[10.5px] leading-[1.7] text-white/80 shadow-[0_10px_30px_-18px_rgba(20,20,23,0.7)]">
        {[
          <><span className="text-lavender-300">export async function</span> POST(req) {"{"}</>,
          <>&nbsp;&nbsp;<span className="text-lavender-300">const</span> reply = <span className="text-lavender-300">await</span> ai.answer(req);</>,
          <>&nbsp;&nbsp;<span className="text-lavender-300">return</span> Response.json(reply);</>,
          <>{"}"}</>,
        ].map((l, i) => (
          <div key={i} className="truncate">
            <span className="mr-3 text-white/25 select-none">{i + 1}</span>
            {l}
          </div>
        ))}
      </pre>
    </div>
  );
}

function Test() {
  return (
    <ul className="flex h-full flex-col justify-center gap-2 px-5">
      {["Mobile, tablet & desktop", "Chrome, Safari & Firefox", "Forms, APIs & edge cases"].map((t) => (
        <li key={t} className={`flex items-center gap-2.5 px-3 py-2 text-xs text-ink ${card}`}>
          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-purple-500 text-white">
            <Check aria-hidden className="size-2.5" strokeWidth={3} />
          </span>
          {t}
        </li>
      ))}
    </ul>
  );
}

function Ship() {
  return (
    <div className="flex h-full flex-col justify-center gap-2.5 px-5">
      <div className="rounded-xl bg-plum-900 p-3 font-mono text-[10.5px] leading-[1.75] text-white/75 shadow-[0_10px_30px_-18px_rgba(20,20,23,0.7)]">
        <div>$ deploy --prod</div>
        <div className="text-white/50">› Building…</div>
        <div className="text-lavender-300">✓ Live in production</div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {["Vercel", "Railway", "Render", "cPanel"].map((p) => (
          <span key={p} className="rounded-full border border-ink/12 bg-white px-2 py-0.5 text-[10px] font-medium text-ink">
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---- Full-size shots for the desktop preview window ---- */

function ShotUnderstand() {
  return (
    <div className="flex h-full flex-col gap-3 p-5 text-[11px]">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-ink">Project brief</span>
        <span className="rounded-full bg-purple-500 px-2 py-0.5 text-[10px] font-medium text-white">Discovery</span>
      </div>
      <dl className={`grid grid-cols-[76px_1fr] gap-x-3 gap-y-2.5 p-3.5 ${card}`}>
        <dt className="text-muted-dark">Goal</dt>
        <dd className="font-medium text-ink">Online booking &amp; payments</dd>
        <dt className="text-muted-dark">Users</dt>
        <dd className="text-ink">Customers · Admin team</dd>
        <dt className="text-muted-dark">Must-have</dt>
        <dd className="flex flex-wrap gap-1">
          {["Auth", "Booking", "Payments", "Dashboard"].map((t) => (
            <span key={t} className="rounded-md bg-mist px-1.5 py-0.5 text-[10px] text-ink">
              {t}
            </span>
          ))}
        </dd>
      </dl>
      <div className={`p-3.5 ${card}`}>
        <div className="flex justify-between text-muted-dark">
          <span>Timeline</span>
          <span>4 weeks</span>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-1.5 rounded-full ${i === 0 ? "bg-purple-500" : "bg-ink/10"}`} />
          ))}
        </div>
      </div>
      <div className="mt-auto flex items-end gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-lavender-300 text-[10px] font-semibold text-ink">C</span>
        <span className={`rounded-bl-md px-3 py-2 text-ink ${card}`}>Can customers pay online at checkout?</span>
      </div>
    </div>
  );
}

function ShotPlan() {
  const cols: [string, string[]][] = [
    ["To do", ["AI assistant", "Reports"]],
    ["In progress", ["Booking API", "Dashboard UI"]],
    ["Done", ["Auth & roles", "Data models", "Wireframes"]],
  ];
  return (
    <div className="flex h-full flex-col gap-3 p-5 text-[11px]">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-ink">Sprint board</span>
        <span className="text-muted-dark">Milestone 1 of 3</span>
      </div>
      <div className="grid flex-1 grid-cols-3 gap-2">
        {cols.map(([name, tasks], c) => (
          <div key={name} className="flex flex-col gap-1.5 rounded-xl bg-white/70 p-2">
            <span className="flex items-center justify-between px-0.5 font-mono text-[9px] tracking-wide text-muted-dark uppercase">
              {name}
              <span>{tasks.length}</span>
            </span>
            {tasks.map((t) => (
              <span key={t} className={`rounded-lg px-2 py-2 leading-tight ${c === 1 ? "bg-purple-500 text-white" : `text-ink ${card}`}`}>
                {t}
                <span className={`mt-1.5 block h-1 w-2/3 rounded-full ${c === 1 ? "bg-white/40" : "bg-ink/10"}`} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function ShotDesign() {
  return (
    <div className="flex h-full flex-col gap-3 p-5 text-[11px]">
      <div className="flex flex-1 gap-3">
        <div className="flex flex-[2] flex-col overflow-hidden rounded-xl bg-white shadow-[0_10px_30px_-18px_rgba(20,20,23,0.5)]">
          <div className="flex items-center gap-1 border-b border-ink/8 px-2.5 py-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 rounded-full bg-ink/15" />
            ))}
          </div>
          <div className="flex flex-1 flex-col gap-2 p-3">
            <span className="block h-2.5 w-3/5 rounded-full bg-purple-500" />
            <span className="block h-1.5 w-4/5 rounded-full bg-ink/15" />
            <span className="block h-5 w-16 rounded-full bg-ink" />
            <div className="mt-auto grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="block h-12 rounded-md border border-dashed border-ink/20 bg-mist" />
              ))}
            </div>
          </div>
        </div>
        <div className="flex w-[78px] flex-col gap-1.5 rounded-[16px] border-4 border-ink bg-white p-1.5">
          <span className="mx-auto block h-1 w-6 rounded-full bg-ink/20" />
          <span className="block h-2 w-4/5 rounded-full bg-purple-500" />
          <span className="block h-1 w-full rounded-full bg-ink/15" />
          <span className="block h-10 rounded-md border border-dashed border-ink/20 bg-mist" />
          <span className="block h-10 rounded-md border border-dashed border-ink/20 bg-mist" />
        </div>
      </div>
      <div className={`flex items-center gap-2 px-3 py-2 ${card}`}>
        <span className="font-semibold text-ink">Aa</span>
        <span className="h-3 w-px bg-ink/10" />
        {["bg-purple-500", "bg-lavender-300", "bg-mist", "bg-ink"].map((c) => (
          <span key={c} className={`size-4 rounded-full border border-ink/10 ${c}`} />
        ))}
        <span className="ml-auto text-muted-dark">Design tokens</span>
      </div>
    </div>
  );
}

function ShotDevelop() {
  const k = "text-lavender-300";
  const lines: ReactNode[] = [
    <><span className={k}>export async function</span> POST(req) {"{"}</>,
    <>&nbsp;&nbsp;<span className={k}>const</span> {"{ message }"} = <span className={k}>await</span> req.json();</>,
    <>&nbsp;&nbsp;<span className={k}>const</span> reply = <span className={k}>await</span> openai.chat.completions</>,
    <>&nbsp;&nbsp;&nbsp;&nbsp;.create({"{"} model, messages: [message] {"}"});</>,
    <>&nbsp;&nbsp;<span className={k}>await</span> db.messages.insert(reply);</>,
    <>&nbsp;&nbsp;<span className={k}>return</span> Response.json(reply);</>,
    <>{"}"}</>,
  ];
  return (
    <div className="flex h-full flex-col overflow-hidden bg-plum-900 font-mono text-[10.5px] text-white/80">
      <div className="flex border-b border-white/10 text-white/45">
        <span className="border-r border-white/10 bg-white/[0.06] px-3 py-2 text-white">route.ts</span>
        <span className="border-r border-white/10 px-3 py-2">page.tsx</span>
        <span className="px-3 py-2">schema.ts</span>
      </div>
      <pre className="flex-1 overflow-hidden p-4 leading-[1.85]">
        {lines.map((l, i) => (
          <div key={i} className="truncate">
            <span className="mr-4 inline-block w-3 text-right text-white/25 select-none">{i + 1}</span>
            {l}
          </div>
        ))}
      </pre>
      <div className="flex items-center gap-2 border-t border-white/10 px-4 py-2 text-white/55">
        <span className="size-1.5 rounded-full bg-lavender-300" />
        Compiled successfully · 0 errors
      </div>
    </div>
  );
}

function ShotTest() {
  const tests = ["Sign up & login", "Booking flow", "Payment webhook", "Admin dashboard", "Mobile layout"];
  return (
    <div className="flex h-full flex-col gap-3 p-5 text-[11px]">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-ink">Test run</span>
        <span className="rounded-full bg-purple-500 px-2 py-0.5 text-[10px] font-medium text-white">All checks passed</span>
      </div>
      <span className="block h-1.5 overflow-hidden rounded-full bg-ink/10">
        <span className="block h-full w-full rounded-full bg-purple-500" />
      </span>
      <ul className={`flex-1 divide-y divide-ink/6 px-3 ${card}`}>
        {tests.map((t, i) => (
          <li key={t} className="flex items-center gap-2.5 py-2 text-ink">
            <span className="grid size-4 shrink-0 place-items-center rounded-full bg-purple-500 text-white">
              <Check aria-hidden className="size-2.5" strokeWidth={3} />
            </span>
            {t}
            <span className="ml-auto font-mono text-[10px] text-muted-dark">{[42, 118, 64, 87, 51][i]}ms</span>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        {[
          { Icon: Smartphone, label: "Mobile" },
          { Icon: Tablet, label: "Tablet" },
          { Icon: Monitor, label: "Desktop" },
        ].map(({ Icon, label }) => (
          <span key={label} className={`flex flex-1 items-center justify-center gap-1.5 py-1.5 text-ink ${card}`}>
            <Icon aria-hidden className="size-3.5" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function ShotShip() {
  return (
    <div className="flex h-full flex-col gap-3 p-5 text-[11px]">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-ink">Production</span>
        <span className="flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-ink shadow-[0_1px_0_rgba(20,20,23,0.06)]">
          <span className="size-1.5 animate-pulse rounded-full bg-purple-500" />
          Ready
        </span>
      </div>
      <div className="rounded-xl bg-plum-900 p-3 font-mono text-[10.5px] leading-[1.8] text-white/70">
        <div>$ deploy --prod</div>
        <div className="text-white/45">› Build completed in 38s</div>
        <div className="text-lavender-300">✓ Live at yourapp.com</div>
      </div>
      <div className={`flex-1 p-3 ${card}`}>
        <div className="flex justify-between text-muted-dark">
          <span>Visitors · last 7 days</span>
          <span className="font-medium text-ink">↑ steady</span>
        </div>
        <svg viewBox="0 0 200 50" className="mt-2 h-12 w-full text-purple-500" preserveAspectRatio="none" aria-hidden>
          <polyline points="0,42 30,36 60,38 90,26 120,28 150,16 200,8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {["Vercel", "Railway", "Render", "DigitalOcean", "cPanel"].map((p) => (
          <span key={p} className="rounded-full border border-ink/12 bg-white px-2 py-0.5 text-[10px] font-medium text-ink">
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}

type Step = {
  title: string;
  lead: string;
  points: [string, string][];
  tags: string[];
  file: string;
  scene: () => ReactNode;
  shot: () => ReactNode;
};

const steps: Step[] = [
  {
    title: "Understand",
    lead: "Start from the business goal, not the tech stack.",
    points: [["Define", "goals, users and what success looks like"], ["Map", "existing workflows and pain points"], ["Agree", "on scope, timeline and priorities"]],
    tags: ["Discovery", "Requirements"],
    file: "brief.md",
    scene: Understand,
    shot: ShotUnderstand,
  },
  {
    title: "Plan",
    lead: "Turn requirements into a clear technical blueprint.",
    points: [["Model", "data, API routes and AI flows"], ["Break", "features into milestones and tasks"], ["Choose", "the right stack — MERN, Next.js or Python"]],
    tags: ["Architecture", "Milestones"],
    file: "sprint.board",
    scene: Plan,
    shot: ShotPlan,
  },
  {
    title: "Design",
    lead: "Shape interfaces that are responsive from the first layout.",
    points: [["Wireframe", "key screens and user flows"], ["Design", "reusable components and their states"], ["Plan", "mobile, tablet and desktop together"]],
    tags: ["UI / UX", "Components"],
    file: "wireframes.fig",
    scene: Design,
    shot: ShotDesign,
  },
  {
    title: "Develop",
    lead: "Build frontend, backend and AI features as one product.",
    points: [["Build", "interfaces in React and Next.js"], ["Ship", "APIs with Node.js, Express or FastAPI"], ["Integrate", "the OpenAI API where AI adds value"]],
    tags: ["MERN", "AI integration"],
    file: "api/chat/route.ts",
    scene: Develop,
    shot: ShotDevelop,
  },
  {
    title: "Test",
    lead: "Validate behaviour before anything goes live.",
    points: [["Check", "layouts across devices and browsers"], ["Verify", "forms, APIs and edge cases"], ["Fix", "issues early, before users see them"]],
    tags: ["QA", "Cross-browser"],
    file: "test-run.log",
    scene: Test,
    shot: ShotTest,
  },
  {
    title: "Ship & Improve",
    lead: "Deploy to production, then keep improving.",
    points: [["Deploy", "on Vercel, Railway, Render or cPanel hosting"], ["Support", "the product after launch"], ["Iterate", "on feedback with new features"]],
    tags: ["Deployment", "Support"],
    file: "deploy.sh",
    scene: Ship,
    shot: ShotShip,
  },
];

// Dial geometry (desktop): labels sit on a ring whose centre is off-screen left; the ring turns
// so the active step always lands on the node at its right edge.
const DIAL = 600;
const GAP_DEG = 38;
const glow = (pct: number) => `color-mix(in srgb, var(--color-lavender-300) ${pct}%, transparent)`;

function StepScene({ step }: { step: Step }) {
  const Scene = step.scene;
  return (
    <div aria-hidden className="relative h-40 overflow-hidden rounded-[22px] bg-mist">
      <div className="absolute inset-0 grid-lines-light opacity-60" />
      <div className="relative h-full transition-transform duration-500 ease-[var(--ease-premium)] group-hover:-translate-y-1 group-hover:scale-[1.02]">
        <Scene />
      </div>
    </div>
  );
}

/** Desktop: a pinned lifecycle — the dial turns, copy and preview cross-fade step by step as you scroll. */
function ProcessStage() {
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const copyCol = useRef<HTMLDivElement>(null);
  const n = steps.length;

  // Stretch the connector from the node to wherever the copy column starts at this width.
  useEffect(() => {
    const fit = () => {
      if (!line.current || !copyCol.current) return;
      const from = line.current.getBoundingClientRect().left;
      const to = copyCol.current.getBoundingClientRect().left;
      line.current.style.width = `${Math.max(32, to - from - 28)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);

  useGsapContext(stage, ({ desktop, motion }) => {
    if (!motion || !stage.current) return;
    const q = gsap.utils.selector(stage.current);
    const labels = q("[data-dial-label]");
    const bars = q("[data-step-bar]");
    const counters = q("[data-step-count]");
    let current = -1;
    const setActive = (i: number) => {
      if (i === current) return;
      current = i;
      labels.forEach((l, j) => (l.dataset.active = String(j === i)));
      bars.forEach((b, j) => (b.dataset.active = String(j <= i)));
      counters.forEach((c) => (c.textContent = String(i + 1).padStart(2, "0")));
    };

    const copy = q("[data-step-copy]");
    const views = q("[data-step-view]");
    gsap.set([...copy.slice(1), ...views.slice(1)], { autoAlpha: 0 });
    gsap.set(q("[data-dial]"), { "--dial": "0deg" });
    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut", duration: 0.45 },
      scrollTrigger: {
        trigger: stage.current,
        start: "top top",
        end: `+=${(n - 1) * 34}%`,
        pin: true,
        anticipatePin: 1,
        scrub: 0.6,
        snap: { snapTo: 1 / (n - 1), inertia: false, duration: { min: 0.2, max: 0.5 }, ease: "power1.inOut" },
        onUpdate: (self) => setActive(Math.round(self.progress * (n - 1))),
      },
    });
    for (let i = 1; i < n; i++) {
      const at = i - 1 + 0.3;
      tl.to(copy[i - 1], { autoAlpha: 0, y: -28 }, at)
        .fromTo(copy[i], { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0 }, at + 0.15)
        // Phones cross-fade the preview without scaling it, so the big panel isn't re-rasterised each frame.
        .to(views[i - 1], desktop ? { autoAlpha: 0, scale: 0.97 } : { autoAlpha: 0 }, at)
        .fromTo(views[i], desktop ? { autoAlpha: 0, scale: 1.03 } : { autoAlpha: 0 }, desktop ? { autoAlpha: 1, scale: 1 } : { autoAlpha: 1 }, at + 0.15);
      if (desktop) tl.to(q("[data-dial]"), { "--dial": `${-i * GAP_DEG}deg` }, at);
    }
    tl.to({}, { duration: 0.3 }, n - 1);
    setActive(0);
  });

  return (
    <div ref={stage} className="relative flex h-svh min-h-[640px] flex-col overflow-hidden pt-24 pb-6 lg:min-h-[680px] lg:pt-28 lg:pb-10 motion-reduce:hidden">
      <div className="container-x text-center">
        <Eyebrow tone="dark">Process</Eyebrow>
        <MaskHeading id="process-title" lines={["How I build."]} className="mt-3 text-[clamp(2rem,3.6vw,3.5rem)] leading-none font-semibold tracking-[-0.045em] text-white lg:mt-4" />
        {/* Compact progress for screens without the dial */}
        <div aria-hidden className="mx-auto mt-5 flex max-w-xs items-center gap-3 lg:hidden">
          <span data-step-count className="font-mono text-xs text-white">
            01
          </span>
          <span className="flex flex-1 gap-1.5">
            {steps.map((s, i) => (
              <span key={s.title} data-step-bar data-active={i === 0} className="h-1 flex-1 rounded-full bg-white/12 transition-colors duration-300 data-[active=true]:bg-lavender-300" />
            ))}
          </span>
          <span className="font-mono text-xs text-white/40">{String(n).padStart(2, "0")}</span>
        </div>
      </div>

      <div className="relative mt-4 flex-1 lg:mt-6">
        {/* Dial */}
        <div aria-hidden className="absolute top-1/2 left-0 hidden lg:block" style={{ width: DIAL, height: DIAL, transform: `translate(-${DIAL * 0.66}px, -50%)` }}>
          <div className="absolute inset-0 rounded-full border border-white/10" style={{ background: `radial-gradient(circle, ${glow(10)}, transparent 65%)` }} />
          <div className="absolute inset-[14%] rounded-full border border-white/[0.06]" />
          <div data-dial className="absolute inset-0" style={{ transform: "rotate(var(--dial, 0deg))" }}>
            {steps.map((s, i) => (
              <span
                key={s.title}
                className="absolute top-1/2 left-1/2 size-0"
                style={{ transform: `rotate(${i * GAP_DEG}deg) translateX(${DIAL / 2}px) rotate(calc(${-i * GAP_DEG}deg - var(--dial, 0deg)))` }}
              >
                <span
                  data-dial-label
                  data-active={i === 0}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-plum-900 px-3.5 py-1.5 font-mono text-xs whitespace-nowrap text-white/50 transition-opacity duration-300 data-[active=true]:opacity-0"
                >
                  {s.title}
                </span>
              </span>
            ))}
          </div>
        </div>
        {/* Active node + connector to the copy */}
        <div aria-hidden className="absolute top-1/2 z-10 hidden -translate-y-1/2 items-center lg:flex" style={{ left: DIAL * 0.34 - 24 }}>
          <span className="grid size-12 place-items-center rounded-full border border-white/20 bg-card-dark" style={{ boxShadow: `0 0 0 8px ${glow(10)}, 0 0 40px ${glow(40)}` }}>
            <span data-step-count className="font-mono text-xs text-white">
              01
            </span>
          </span>
          <span ref={line} className="h-px w-16 bg-gradient-to-r from-lavender-300/70 to-transparent" />
        </div>

        <div className="container-x grid h-full grid-cols-1 content-center gap-4 lg:grid-cols-12 lg:content-normal lg:items-center lg:gap-8">
          {/* Copy */}
          <div ref={copyCol} className="relative h-[200px] sm:h-[230px] lg:col-span-5 lg:col-start-4 lg:h-[340px]">
            {steps.map((s, i) => (
              <div key={s.title} data-step-copy className={`absolute inset-0 flex flex-col justify-center ${i > 0 ? "opacity-0" : ""}`}>
                <h3 className="text-[clamp(1.9rem,4vw,3.75rem)] leading-none font-semibold tracking-[-0.045em] text-white">{s.title}</h3>
                <p className="mt-3 max-w-md text-[clamp(1rem,1.6vw,1.45rem)] leading-snug text-lavender-300 lg:mt-5">{s.lead}</p>
                <ul className="mt-4 space-y-1.5 text-[13.5px] text-white/60 lg:mt-7 lg:space-y-2.5 lg:text-[15px]">
                  {s.points.map(([b, rest]) => (
                    <li key={b} className="flex gap-3">
                      <span aria-hidden className="mt-[9px] size-1 shrink-0 rounded-full bg-lavender-300" />
                      <span>
                        <strong className="font-semibold text-white">{b}</strong> {rest}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 hidden flex-wrap gap-2 lg:flex">
                  {s.tags.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 font-mono text-xs text-white/80">
                      {t}
                      <ArrowUpRight aria-hidden className="size-3 text-white/40" />
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Preview window */}
          <div className="relative h-[clamp(230px,36svh,320px)] sm:h-[300px] lg:col-span-4 lg:h-[400px]">
            {steps.map((s, i) => {
              const Shot = s.shot;
              return (
                <div
                  key={s.title}
                  data-step-view
                  aria-hidden
                  className={`absolute inset-0 flex flex-col overflow-hidden rounded-[22px] border border-white/12 bg-white/[0.04] p-1.5 lg:rounded-[28px] lg:p-2 ${i > 0 ? "opacity-0" : ""}`}
                  style={{ boxShadow: `0 40px 80px -40px ${glow(45)}` }}
                >
                  <div className="flex items-center gap-2 px-3 pt-1.5 pb-2 lg:pt-2 lg:pb-3">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="size-2 rounded-full bg-white/15" />
                    ))}
                    <span className="ml-2 font-mono text-[11px] text-white/45">{s.file}</span>
                  </div>
                  <div className="relative flex-1 overflow-hidden rounded-[18px] bg-mist lg:rounded-[22px]">
                    {/* Shots are laid out for the desktop window; smaller screens show them scaled down. */}
                    <div className="absolute top-0 left-0 h-[143%] w-[143%] origin-top-left scale-[0.7] sm:h-[118%] sm:w-[118%] sm:scale-[0.85] lg:h-full lg:w-full lg:scale-100">
                      <Shot />
                    </div>
                  </div>
                  <div className="hidden items-center justify-between px-3 pt-3 font-mono text-[11px] text-white/40 lg:flex">
                    <span>
                      Step {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                    </span>
                    <span>{s.title}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** "How I build." — a pinned, scroll-driven lifecycle (with the dial on desktop); swipeable step cards for reduced motion. */
export function Process() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="on-dark relative z-10 overflow-clip bg-ink">
      <ProcessStage />

      <div className="container-x hidden py-20 sm:py-24 motion-reduce:block">
        <SectionHeading
          id="process-title-cards"
          tone="dark"
          eyebrow="Process"
          lines={["How I build."]}
          align="split"
          intro="A steady, repeatable path from a requirement to a working product."
        />
        <ol
          data-reveal-group
          aria-label="Process steps"
          tabIndex={0}
          className="-mx-4 mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-white/60 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 lg:gap-5 [&::-webkit-scrollbar]:hidden"
        >
          {steps.map((s, i) => (
            <li key={s.title} data-reveal className="group flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] border border-white/10 bg-white p-2 sm:w-auto">
              <StepScene step={s} />
              <div className="flex flex-1 flex-col px-4 pt-5 pb-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-full bg-purple-500 font-mono text-[11px] text-white">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="text-[21px] leading-tight font-semibold tracking-[-0.02em] text-ink">{s.title}</h3>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-dark">{s.lead}</p>
              </div>
            </li>
          ))}
        </ol>
        <p aria-hidden className="mt-4 text-center text-xs text-white/50 sm:hidden">
          Swipe to see every step →
        </p>
      </div>
    </section>
  );
}
