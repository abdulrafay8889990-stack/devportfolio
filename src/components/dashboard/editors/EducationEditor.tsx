"use client";

import type { Education, EducationItem } from "@/lib/schema";
import { Card, Repeater, StringList, TextInput } from "../fields";
import { SaveBar, useSectionEditor } from "../useSectionEditor";

export function EducationEditor({ initial }: { initial: Education }) {
  const { data, setData, dirty, state, save, reset } = useSectionEditor("education", initial);

  return (
    <div className="space-y-6">
      <Card title="Education">
        <Repeater<EducationItem>
          items={data.items}
          onChange={(items) => setData({ ...data, items })}
          title={(e) => e.school}
          subtitle={(e) => `${e.credential} · ${e.start} – ${e.end}`}
          addLabel="Add education"
          create={() => ({ school: "", credential: "", field: "", start: "", end: "" })}
          render={(e, update) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="School / institution" value={e.school} onChange={(school) => update({ school })} />
              <TextInput label="Credential" value={e.credential} onChange={(credential) => update({ credential })} />
              <TextInput label="Field of study" value={e.field} onChange={(field) => update({ field })} />
              <div className="grid grid-cols-2 gap-3">
                <TextInput label="Start" value={e.start} onChange={(start) => update({ start })} />
                <TextInput label="End" value={e.end} onChange={(end) => update({ end })} />
              </div>
            </div>
          )}
        />
      </Card>

      <Card title="Core strengths" description="The large typographic list on the home page and the resume.">
        <StringList label="Strengths" items={data.strengths} onChange={(strengths) => setData({ ...data, strengths })} placeholder="e.g. Debugging & Problem Solving" />
      </Card>

      <SaveBar dirty={dirty} state={state} onSave={save} onReset={reset} />
    </div>
  );
}
