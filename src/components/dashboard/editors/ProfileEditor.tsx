"use client";

import { Download, ExternalLink, FileText, Trash2 } from "lucide-react";
import type { Profile, Social } from "@/lib/schema";
import { socialPlatforms } from "@/lib/schema";
import { SocialIcon } from "@/components/ui/Icons";
import { Card, NumberInput, Repeater, Select, TextArea, TextInput, Toggle } from "../fields";
import { ImageUpload } from "../ImageUpload";
import { SaveBar, useSectionEditor } from "../useSectionEditor";

export type ProfilePart = "identity" | "contact" | "resume";

const platformLabels: Record<Social["platform"], string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  x: "X (Twitter)",
  facebook: "Facebook",
  youtube: "YouTube",
  dribbble: "Dribbble",
  behance: "Behance",
  website: "Website",
  other: "Other",
};

/** One profile.json, edited in three focused pages: identity, contact & socials, resume. */
export function ProfileEditor({ initial, part }: { initial: Profile; part: ProfilePart }) {
  const { data, setData, dirty, state, save, reset } = useSectionEditor("profile", initial);
  const set = (patch: Partial<Profile>) => setData({ ...data, ...patch });

  return (
    <div className="space-y-6">
      {part === "identity" ? (
        <>
          <Card title="Identity" description="Shown in the hero, navigation, footer, metadata and resume.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Full name" value={data.name} onChange={(name) => set({ name })} />
              <TextInput label="Role / title" value={data.role} onChange={(role) => set({ role })} />
              <TextArea className="sm:col-span-2" label="Summary" rows={6} value={data.summary} onChange={(summary) => set({ summary })} hint="Used on the About and Resume pages." />
            </div>
          </Card>
          <Card title="Stats" description="Headline numbers on the home About section and the About page. Set the value to “auto” to count your projects automatically (e.g. 43+), so it updates when you add one.">
            <Repeater<Profile["stats"][number]>
              items={data.stats}
              onChange={(stats) => set({ stats })}
              title={(s) => `${s.value} ${s.label}`}
              addLabel="Add stat"
              create={() => ({ value: "", label: "" })}
              render={(s, update) => (
                <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                  <TextInput label="Value" value={s.value} placeholder="auto or 1+" onChange={(value) => update({ value })} />
                  <TextInput label="Label" value={s.label} placeholder="Projects delivered" onChange={(label) => update({ label })} />
                </div>
              )}
            />
          </Card>
          <Card title="Hero image"description="The big portrait on the home page. A cutout PNG/WebP (transparent background) looks best.">
            <div className="grid gap-4 lg:grid-cols-2">
              <ImageUpload
                label="Home hero portrait"
                kind="hero"
                preview={data.heroPhoto.src}
                hint="PNG/WebP with a transparent background works best (converted to WebP)."
                onUploaded={(r) => set({ heroPhoto: { src: r.src, width: r.width ?? data.heroPhoto.width, height: r.height ?? data.heroPhoto.height } })}
              />
              <div className="grid grid-cols-2 gap-3 self-end">
                <NumberInput label="Width" value={data.heroPhoto.width} onChange={(width) => set({ heroPhoto: { ...data.heroPhoto, width } })} />
                <NumberInput label="Height" value={data.heroPhoto.height} onChange={(height) => set({ heroPhoto: { ...data.heroPhoto, height } })} />
              </div>
            </div>
          </Card>
          <Card title="About image" description="The editorial portrait on the home “About” section and the About page.">
            <div className="grid gap-4 lg:grid-cols-2">
              <ImageUpload
                label="About portrait"
                kind="about"
                preview={data.aboutPhoto.src}
                hint="Any photo — a 4:5 portrait fills the frame best (converted to WebP)."
                onUploaded={(r) => set({ aboutPhoto: { src: r.src, width: r.width ?? data.aboutPhoto.width, height: r.height ?? data.aboutPhoto.height } })}
              />
              <div className="grid grid-cols-2 gap-3 self-end">
                <NumberInput label="Width" value={data.aboutPhoto.width} onChange={(width) => set({ aboutPhoto: { ...data.aboutPhoto, width } })} />
                <NumberInput label="Height" value={data.aboutPhoto.height} onChange={(height) => set({ aboutPhoto: { ...data.aboutPhoto, height } })} />
              </div>
            </div>
          </Card>
          <Card title="Social / metadata image" description="Used for link previews when the site is shared (Open Graph), not shown on the pages themselves.">
            <div className="grid gap-4 lg:grid-cols-2">
              <ImageUpload
                label="Share image"
                kind="profile"
                preview={data.photo.src}
                hint="JPG/PNG/WebP — converted to AVIF, WebP and JPG."
                onUploaded={(r) => set({ photo: { src: r.src, width: r.width ?? data.photo.width, height: r.height ?? data.photo.height } })}
              />
              <div className="grid grid-cols-2 gap-3 self-end">
                <NumberInput label="Width" value={data.photo.width} onChange={(width) => set({ photo: { ...data.photo, width } })} />
                <NumberInput label="Height" value={data.photo.height} onChange={(height) => set({ photo: { ...data.photo, height } })} />
              </div>
            </div>
          </Card>
        </>
      ) : null}

      {part === "contact" ? (
        <>
          <Card title="Contact details" description="Shown in the footer and on the contact page. Contact-form messages go to CONTACT_TO, or this email when it isn't set.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Email" type="email" value={data.email} onChange={(email) => set({ email })} />
              <TextInput label="Phone number" value={data.phone} placeholder="+92 300 0000000" onChange={(phone) => set({ phone })} />
              <TextInput label="Location" value={data.location} onChange={(location) => set({ location })} />
              <TextInput label="Availability line" value={data.availability} onChange={(availability) => set({ availability })} hint="The green status line on the contact page." />
              <div className="sm:col-span-2">
                <Toggle label="Show phone number on the site" checked={data.showPhone} onChange={(showPhone) => set({ showPhone })} hint="When off, the number is kept here but hidden publicly." />
              </div>
            </div>
          </Card>

          <Card title="Social links" description="Shown in the footer, mobile menu and contact page, in this order. Leave the URL empty to hide a link.">
            <Repeater<Social>
              items={data.socials}
              onChange={(socials) => set({ socials })}
              title={(s) => s.label}
              subtitle={(s) => s.url || "No URL — hidden"}
              addLabel="Add social link"
              create={() => ({ platform: "linkedin", label: "LinkedIn", handle: "", url: "" })}
              render={(s, update) => (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-end gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[rgba(20,20,23,0.12)] bg-white text-plum-700" title="Icon preview">
                      <SocialIcon platform={s.platform} className="size-5" />
                    </span>
                    <Select
                      className="flex-1"
                      label="Platform (sets the icon)"
                      value={s.platform}
                      options={socialPlatforms.map((p) => ({ value: p, label: platformLabels[p] }))}
                      onChange={(platform) => update({ platform, ...(s.label === platformLabels[s.platform] || !s.label ? { label: platformLabels[platform] } : {}) })}
                    />
                  </div>
                  <TextInput label="Label" value={s.label} onChange={(label) => update({ label })} />
                  <TextInput label="URL" value={s.url} placeholder="https://…" onChange={(url) => update({ url })} />
                  <TextInput label="Handle (display text)" value={s.handle} placeholder="@username" onChange={(handle) => update({ handle })} />
                </div>
              )}
            />
          </Card>
        </>
      ) : null}

      {part === "resume" ? (
        <Card title="Resume PDF" description="The file behind every “Download CV” and “Open PDF” button. The resume page text itself comes from your Profile, Experience, Skills and Education.">
          <div className="space-y-5">
            {data.resumePdf ? (
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[rgba(20,20,23,0.1)] bg-white p-4">
                <span className="grid size-12 place-items-center rounded-xl bg-mist text-plum-700">
                  <FileText className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{data.resumePdf.split("/").pop()}</p>
                  <p className="truncate font-mono text-xs text-muted-dark">{data.resumePdf}</p>
                </div>
                <a href={data.resumePdf} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(20,20,23,0.14)] px-3.5 py-2 text-sm font-medium hover:bg-offwhite">
                  <ExternalLink className="size-4" /> Open
                </a>
                <a href={data.resumePdf} download className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(20,20,23,0.14)] px-3.5 py-2 text-sm font-medium hover:bg-offwhite">
                  <Download className="size-4" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => confirm("Hide the resume download buttons on the site?") && set({ resumePdf: "" })}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(20,20,23,0.14)] px-3.5 py-2 text-sm font-medium text-[#b42357] hover:border-[#b42357]/40"
                >
                  <Trash2 className="size-4" /> Remove
                </button>
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-[rgba(20,20,23,0.2)] p-4 text-sm text-muted-dark">No resume file — download buttons are hidden on the site.</p>
            )}
            <ImageUpload
              label="Upload a new resume"
              kind="resume"
              accept="application/pdf"
              name={data.name}
              hint="PDF only, up to 4 MB. Replaces the current file after you save."
              onUploaded={(r) => set({ resumePdf: r.src })}
            />
            {data.resumePdf ? (
              <div className="overflow-hidden rounded-2xl border border-[rgba(20,20,23,0.1)] bg-white">
                <iframe title="Resume preview" src={`${data.resumePdf}#view=FitH`} className="h-[70vh] w-full" />
              </div>
            ) : null}
          </div>
        </Card>
      ) : null}

      <SaveBar dirty={dirty} state={state} onSave={save} onReset={reset} />
    </div>
  );
}
