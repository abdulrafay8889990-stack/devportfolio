"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { Award, Awards } from "@/lib/schema";
import { Card, IconBtn, Repeater, TextArea, TextInput, Toggle } from "../fields";
import { ImageUpload } from "../ImageUpload";
import { SaveBar, useSectionEditor } from "../useSectionEditor";

const blank = (): Award => ({ title: "", position: "Winner", organizer: "", year: "", description: "", images: [], link: "", hidden: false });

type Photo = Award["images"][number];

/** Award photos in display order; the first is the card cover. */
function PhotosEditor({ images, onChange }: { images: Photo[]; onChange: (v: Photo[]) => void }) {
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      <ImageUpload
        label={`Photos · ${images.length} image${images.length === 1 ? "" : "s"}`}
        kind="award"
        hint="Trophy, certificate or stage photo. Each upload adds one image — the first is the cover."
        onUploaded={(r) => onChange([...images, { src: r.src, width: r.width ?? 1200, height: r.height ?? 900 }])}
      />
      {images.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {images.map((img, i) => (
            <li key={img.src} className="flex items-center gap-3 rounded-2xl border border-[rgba(20,20,23,0.1)] bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${img.src}.webp`} alt="" className="size-20 shrink-0 rounded-lg bg-mist object-cover" />
              <span className="min-w-0 flex-1 text-xs text-muted-dark">{i === 0 ? "Cover photo" : `Photo ${i + 1}`}</span>
              <div className="flex gap-1.5">
                <IconBtn label="Move up" onClick={() => move(i, -1)}><ArrowUp className="size-4" /></IconBtn>
                <IconBtn label="Move down" onClick={() => move(i, 1)}><ArrowDown className="size-4" /></IconBtn>
                <IconBtn label="Remove photo" danger onClick={() => onChange(images.filter((_, j) => j !== i))}><Trash2 className="size-4" /></IconBtn>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function AwardsEditor({ initial }: { initial: Awards }) {
  const { data, setData, dirty, state, save, reset } = useSectionEditor("awards", initial);
  const set = (patch: Partial<Awards>) => setData({ ...data, ...patch });

  return (
    <div className="space-y-6">
      <Card title="Section heading" description="The text above the award cards on the home and About pages.">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextInput label="Small label" value={data.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
          <TextInput label="Heading (line 1)" value={data.title} onChange={(title) => set({ title })} />
          <TextInput label="Heading (line 2, highlighted)" value={data.titleAccent} onChange={(titleAccent) => set({ titleAccent })} />
        </div>
        <TextArea className="mt-4" label="Intro" value={data.intro} onChange={(intro) => set({ intro })} rows={2} />
      </Card>

      <Card
        title="Awards & achievements"
        description="Shown in this order. The section hides itself when every award is hidden or the list is empty."
      >
        <Repeater<Award>
          items={data.awards}
          onChange={(awards) => set({ awards })}
          title={(a) => a.title}
          subtitle={(a) =>
            [a.position, a.organizer, a.year, a.images.length ? `${a.images.length} photo${a.images.length === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ") +
            (a.hidden ? " · hidden" : "")
          }
          addLabel="Add award"
          create={blank}
          render={(a, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Competition / award" value={a.title} onChange={(title) => update({ title })} placeholder="e.g. TechWiz 7" />
                <TextInput label="Position" value={a.position} onChange={(position) => update({ position })} placeholder="Winner, 1st Place, Runner-up…" />
                <TextInput label="Organizer" value={a.organizer} onChange={(organizer) => update({ organizer })} placeholder="e.g. Aptech" />
                <TextInput label="Year" value={a.year} onChange={(year) => update({ year })} placeholder="e.g. 2025" />
                <TextInput label="Link (optional)" value={a.link} onChange={(link) => update({ link })} placeholder="https://… (certificate or post)" />
                <div className="flex items-end pb-1">
                  <Toggle label="Show on site" checked={!a.hidden} onChange={(show) => update({ hidden: !show })} />
                </div>
              </div>
              <TextArea label="Description" value={a.description} onChange={(description) => update({ description })} rows={3} />
              <PhotosEditor images={a.images} onChange={(images) => update({ images })} />
            </>
          )}
        />
      </Card>
      <SaveBar dirty={dirty} state={state} onSave={save} onReset={reset} />
    </div>
  );
}
