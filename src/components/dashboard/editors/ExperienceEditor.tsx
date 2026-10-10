"use client";

import type { Experience, Role } from "@/lib/schema";
import { Card, Repeater, StringList, TextArea, TextInput, Toggle } from "../fields";
import { SaveBar, useSectionEditor } from "../useSectionEditor";

export function ExperienceEditor({ initial }: { initial: Experience }) {
  const { data, setData, dirty, state, save, reset } = useSectionEditor("experience", initial);

  return (
    <div className="space-y-6">
      <Card title="Roles" description="Most recent first. Shown on the home timeline, the Experience page and the resume.">
        <Repeater<Role>
          items={data.roles}
          onChange={(roles) => setData({ ...data, roles })}
          title={(r) => `${r.company} — ${r.role}`}
          subtitle={(r) => `${r.start} – ${r.end}${r.current ? " · current" : ""}`}
          addLabel="Add role"
          create={() => ({ company: "", role: "", start: "", end: "Present", current: false, location: "", bullets: [], focus: [] })}
          render={(r, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Company" value={r.company} onChange={(company) => update({ company })} />
                <TextInput label="Role" value={r.role} onChange={(role) => update({ role })} />
                <TextInput label="Start" placeholder="Mar 2026" value={r.start} onChange={(start) => update({ start })} />
                <TextInput label="End" placeholder="Present" value={r.end} onChange={(end) => update({ end })} />
                <TextInput label="Location" value={r.location} onChange={(location) => update({ location })} />
                <div className="flex items-end pb-1">
                  <Toggle label="Current role" checked={r.current} onChange={(current) => update({ current })} hint="Gets the purple timeline node." />
                </div>
              </div>
              <StringList label="Responsibilities" multiline items={r.bullets} onChange={(bullets) => update({ bullets })} placeholder="What you did in this role…" />
              <StringList label="Focus areas (tags)" items={r.focus} onChange={(focus) => update({ focus })} placeholder="e.g. APIs" />
            </>
          )}
        />
      </Card>

      <Card title="Selected technical experience" description="The two highlight blocks on the Experience and About pages.">
        <Repeater<Experience["technical"][number]>
          items={data.technical}
          onChange={(technical) => setData({ ...data, technical })}
          title={(t) => t.title}
          addLabel="Add highlight"
          create={() => ({ title: "", body: "" })}
          render={(t, update) => (
            <>
              <TextInput label="Title" value={t.title} onChange={(title) => update({ title })} />
              <TextArea label="Description" value={t.body} onChange={(body) => update({ body })} />
            </>
          )}
        />
      </Card>

      <SaveBar dirty={dirty} state={state} onSave={save} onReset={reset} />
    </div>
  );
}
