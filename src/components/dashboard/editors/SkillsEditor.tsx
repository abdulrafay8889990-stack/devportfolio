"use client";

import type { Skill, SkillGroup, Skills } from "@/lib/schema";
import { iconSlugs } from "@/lib/icons";
import { TechMark } from "@/components/ui/Icons";
import { Card, Repeater, Select, TextInput, Toggle } from "../fields";
import { SaveBar, useSectionEditor } from "../useSectionEditor";

const iconOptions = [{ value: "", label: "— monogram —" }, ...iconSlugs.map((s) => ({ value: s, label: s }))];

export function SkillsEditor({ initial }: { initial: Skills }) {
  const { data, setData, dirty, state, save, reset } = useSectionEditor("skills", initial);

  return (
    <div className="space-y-6">
      <Card title="Skill groups" description="Groups appear on the Skills page, the constellation and the resume. Skills marked “marquee” scroll across the home page.">
        <Repeater<SkillGroup>
          items={data.groups}
          onChange={(groups) => setData({ groups })}
          title={(g) => g.title}
          subtitle={(g) => `${g.skills.length} skills · ${g.skills.map((s) => s.name).join(", ")}`}
          addLabel="Add group"
          create={() => ({ id: `group-${data.groups.length + 1}`, title: "New group", blurb: "", skills: [] })}
          render={(g, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <TextInput label="Title" value={g.title} onChange={(title) => update({ title })} />
                <TextInput label="ID" value={g.id} onChange={(id) => update({ id: id.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} hint="Lowercase, used internally." />
                <TextInput label="Blurb" value={g.blurb} onChange={(blurb) => update({ blurb })} />
              </div>
              <div>
                <p className="mb-2 text-[13px] font-medium text-ink">Skills</p>
                <Repeater<Skill>
                  items={g.skills}
                  onChange={(skills) => update({ skills })}
                  title={(s) => s.name}
                  subtitle={(s) => `${s.icon || "monogram " + s.mono}${s.marquee ? " · marquee" : ""}`}
                  addLabel="Add skill"
                  create={() => ({ name: "", mono: "", icon: "", marquee: true })}
                  render={(s, up) => (
                    <div className="grid items-end gap-4 sm:grid-cols-[1fr_120px_1fr_auto]">
                      <TextInput label="Name" value={s.name} onChange={(name) => up({ name, mono: s.mono || name.slice(0, 2) })} />
                      <TextInput label="Monogram" value={s.mono} onChange={(mono) => up({ mono: mono.slice(0, 4) })} />
                      <Select label="Icon" value={s.icon} options={iconOptions} onChange={(icon) => up({ icon })} />
                      <span className="grid size-11 place-items-center rounded-xl border border-[rgba(42,17,57,0.12)] bg-white text-plum-700" title="Preview">
                        <TechMark skill={s} className="size-5" />
                      </span>
                      <div className="sm:col-span-4">
                        <Toggle label="Show in home marquee" checked={s.marquee} onChange={(marquee) => up({ marquee })} />
                      </div>
                    </div>
                  )}
                />
              </div>
            </>
          )}
        />
      </Card>
      <SaveBar dirty={dirty} state={state} onSave={save} onReset={reset} />
    </div>
  );
}
