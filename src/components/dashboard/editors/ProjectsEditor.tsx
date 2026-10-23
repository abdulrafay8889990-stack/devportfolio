"use client";

import { ExternalLink } from "lucide-react";
import type { Project } from "@/lib/schema";
import { projectCategories } from "@/lib/schema";
import { Card, NumberInput, Repeater, Select, StringList, TextArea, TextInput, Toggle } from "../fields";
import { ImageUpload } from "../ImageUpload";
import { SaveBar, useSectionEditor } from "../useSectionEditor";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const blank = (): Project => ({
  slug: "",
  name: "",
  type: "",
  category: "Web App",
  liveUrl: "",
  tone: "light",
  featured: false,
  hidden: false,
  images: { desktop: { src: "/projects/new/desktop", width: 1440, height: 900 } },
  year: "",
  role: "",
  stack: [],
  github: "",
  overview: "",
  problem: "",
  objectives: [],
  approach: "",
  features: [],
  challenges: "",
  solution: "",
  outcome: "",
});

export function ProjectsEditor({ initial }: { initial: { projects: Project[] } }) {
  const { data, setData, dirty, state, save, reset } = useSectionEditor("projects", initial);

  return (
    <div className="space-y-6">
      <Card
        title="Projects"
        description="Order here is the order on the Work page. Up to four “featured” projects appear on the home page. Empty case-study fields are hidden on the site."
      >
        <Repeater<Project>
          items={data.projects}
          onChange={(projects) => setData({ projects })}
          title={(p) => p.name}
          subtitle={(p) => `${p.category} · /projects/${p.slug}${p.featured ? " · featured" : ""}${p.hidden ? " · hidden" : ""}`}
          addLabel="Add project"
          create={blank}
          render={(p, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Project name"
                  value={p.name}
                  onChange={(name) => update({ name, ...(p.slug ? {} : { slug: slugify(name) }) })}
                />
                <TextInput label="Slug (URL)" value={p.slug} onChange={(slug) => update({ slug: slugify(slug) })} hint={`/projects/${p.slug || "…"}`} />
                <TextInput label="Short type" value={p.type} onChange={(type) => update({ type })} placeholder="e.g. Apparel storefront" />
                <Select label="Category" value={p.category} options={projectCategories} onChange={(category) => update({ category })} />
                <TextInput label="Live URL" value={p.liveUrl} onChange={(liveUrl) => update({ liveUrl })} placeholder="https://…" />
                <TextInput label="GitHub URL" value={p.github} onChange={(github) => update({ github })} placeholder="Only if public" />
                <Select
                  label="Card style"
                  value={p.tone}
                  options={[
                    { value: "light", label: "Light (browser mockup)" },
                    { value: "dark", label: "Dark purple" },
                    { value: "editorial", label: "Full-width editorial" },
                  ]}
                  onChange={(tone) => update({ tone })}
                />
                <div className="flex items-end pb-1">
                  <Toggle label="Featured on home page" checked={p.featured} onChange={(featured) => update({ featured })} />
                </div>
                <div className="flex items-end pb-1">
                  <Toggle label="Show on site" checked={!p.hidden} onChange={(show) => update({ hidden: !show })} />
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-3">
                  <ImageUpload
                    label="Desktop screenshot"
                    kind="desktop"
                    slug={p.slug}
                    preview={p.images.desktop.src}
                    hint="Wide screenshot (≈1440×900)."
                    onUploaded={(r) => update({ images: { ...p.images, desktop: { src: r.src, width: r.width ?? 1440, height: r.height ?? 900 } } })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <NumberInput label="Width" value={p.images.desktop.width} onChange={(width) => update({ images: { ...p.images, desktop: { ...p.images.desktop, width } } })} />
                    <NumberInput label="Height" value={p.images.desktop.height} onChange={(height) => update({ images: { ...p.images, desktop: { ...p.images.desktop, height } } })} />
                  </div>
                </div>
                <div className="space-y-3">
                  <ImageUpload
                    label="Mobile screenshot (optional)"
                    kind="mobile"
                    slug={p.slug}
                    preview={p.images.mobile?.src}
                    hint="Tall screenshot (≈390×844)."
                    onUploaded={(r) => update({ images: { ...p.images, mobile: { src: r.src, width: r.width ?? 780, height: r.height ?? 1688 } } })}
                  />
                  {p.images.mobile ? (
                    <button type="button" onClick={() => update({ images: { desktop: p.images.desktop } })} className="text-xs font-medium text-[#b42357] hover:underline">
                      Remove mobile screenshot
                    </button>
                  ) : null}
                </div>
              </div>

              <details className="group rounded-2xl border border-[rgba(20,20,23,0.1)] bg-white p-4 open:pb-5">
                <summary className="cursor-pointer text-sm font-semibold text-ink">Case study (optional — only filled fields are shown)</summary>
                <div className="mt-4 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput label="Year" value={p.year} onChange={(year) => update({ year })} />
                    <TextInput label="My role" value={p.role} onChange={(role) => update({ role })} />
                  </div>
                  <StringList label="Technology stack" items={p.stack} onChange={(stack) => update({ stack })} placeholder="e.g. React" />
                  <TextArea label="Overview" value={p.overview} onChange={(overview) => update({ overview })} rows={3} />
                  <TextArea label="Problem" value={p.problem} onChange={(problem) => update({ problem })} rows={3} />
                  <StringList label="Objectives" multiline items={p.objectives} onChange={(objectives) => update({ objectives })} />
                  <TextArea label="Architecture / approach" value={p.approach} onChange={(approach) => update({ approach })} rows={3} />
                  <StringList label="Key features" multiline items={p.features} onChange={(features) => update({ features })} />
                  <TextArea label="Development challenges" value={p.challenges} onChange={(challenges) => update({ challenges })} rows={3} />
                  <TextArea label="Solution" value={p.solution} onChange={(solution) => update({ solution })} rows={3} />
                  <TextArea label="Outcome" value={p.outcome} onChange={(outcome) => update({ outcome })} rows={3} />
                </div>
              </details>

              {p.slug ? (
                <a href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-plum-700 hover:underline">
                  Open project page <ExternalLink className="size-3.5" />
                </a>
              ) : null}
            </>
          )}
        />
      </Card>
      <SaveBar dirty={dirty} state={state} onSave={save} onReset={reset} />
    </div>
  );
}
