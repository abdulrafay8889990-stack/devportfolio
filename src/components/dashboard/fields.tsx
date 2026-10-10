"use client";

import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2, X } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

export const inputCls =
  "w-full rounded-xl border border-[rgba(42,17,57,0.14)] bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted focus:border-purple-500 focus:shadow-[0_0_0_4px_rgba(145,83,156,0.12)]";

export function Field({ label, hint, error, children, className = "" }: { label: string; hint?: string; error?: string; children: (id: string) => ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-ink">
        {label}
      </label>
      {children(id)}
      {error ? <p className="mt-1.5 text-xs text-[#b42357]">{error}</p> : hint ? <p className="mt-1.5 text-xs text-muted-dark">{hint}</p> : null}
    </div>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = "text",
  className,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
  type?: string;
  className?: string;
  error?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(id) => <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />}
    </Field>
  );
}

export function NumberInput({ label, value, onChange, className }: { label: string; value: number; onChange: (v: number) => void; className?: string }) {
  return (
    <Field label={label} className={className}>
      {(id) => <input id={id} type="number" min={1} value={value} onChange={(e) => onChange(Number(e.target.value) || 1)} className={inputCls} />}
    </Field>
  );
}

export function TextArea({ label, value, onChange, hint, rows = 4, className, placeholder }: { label: string; value: string; onChange: (v: string) => void; hint?: string; rows?: number; className?: string; placeholder?: string }) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => <textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${inputCls} resize-y leading-relaxed`} />}
    </Field>
  );
}

export function Select<T extends string>({ label, value, options, onChange, className, hint }: { label: string; value: T; options: readonly T[] | { value: T; label: string }[]; onChange: (v: T) => void; className?: string; hint?: string }) {
  const opts = (options as readonly (T | { value: T; label: string })[]).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Field label={label} className={className} hint={hint}>
      {(id) => (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={`${inputCls} appearance-none pr-9`}>
          {opts.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors ${checked ? "bg-plum-700" : "bg-[#d9d2de]"}`}
      >
        <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : ""}`} />
      </button>
      <span>
        <span className="block text-[14px] font-medium text-ink">{label}</span>
        {hint ? <span className="block text-xs text-muted-dark">{hint}</span> : null}
      </span>
    </label>
  );
}

/** Editable list of short strings (bullets, tags, features…). */
export function StringList({ label, items, onChange, placeholder = "Add item…", multiline = false, hint }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder?: string; multiline?: boolean; hint?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...items, v]);
    setDraft("");
  };
  const set = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-ink">{label}</p>
      {hint ? <p className="-mt-1 mb-2 text-xs text-muted-dark">{hint}</p> : null}
      {multiline ? (
        <ul className="space-y-2">
          {items.map((it, i) => (
            <li key={i} className="flex items-start gap-2">
              <textarea rows={2} value={it} onChange={(e) => set(i, e.target.value)} className={`${inputCls} resize-y text-sm`} aria-label={`${label} ${i + 1}`} />
              <div className="flex flex-col gap-1">
                <IconBtn label="Move up" onClick={() => move(i, -1)}><ArrowUp className="size-3.5" /></IconBtn>
                <IconBtn label="Move down" onClick={() => move(i, 1)}><ArrowDown className="size-3.5" /></IconBtn>
                <IconBtn label="Remove" danger onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 className="size-3.5" /></IconBtn>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {items.map((it, i) => (
            <li key={i} className="inline-flex items-center gap-1 rounded-full bg-mist py-1 pr-1 pl-3 text-sm text-plum-900">
              {it}
              <button type="button" aria-label={`Remove ${it}`} onClick={() => onChange(items.filter((_, j) => j !== i))} className="grid size-6 place-items-center rounded-full hover:bg-white">
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 flex gap-2">
        {multiline ? (
          <textarea rows={2} value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} className={`${inputCls} resize-y text-sm`} aria-label={`New ${label}`} />
        ) : (
          <input
            value={draft}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            className={`${inputCls} text-sm`}
            aria-label={`New ${label}`}
          />
        )}
        <button type="button" onClick={add} className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[rgba(42,17,57,0.14)] bg-white px-3.5 py-2.5 text-sm font-medium text-ink hover:border-plum-700/40">
          <Plus className="size-4" /> Add
        </button>
      </div>
    </div>
  );
}

export function IconBtn({ label, onClick, children, danger = false }: { label: string; onClick: () => void; children: ReactNode; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid size-8 place-items-center rounded-lg border border-[rgba(42,17,57,0.1)] bg-white text-muted-dark transition-colors ${danger ? "hover:border-[#b42357]/40 hover:text-[#b42357]" : "hover:border-plum-700/40 hover:text-plum-700"}`}
    >
      {children}
    </button>
  );
}

/** Collapsible, reorderable list of objects. */
export function Repeater<T>({
  items,
  onChange,
  render,
  title,
  subtitle,
  create,
  addLabel,
  defaultOpen = false,
}: {
  items: T[];
  onChange: (v: T[]) => void;
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
  title: (item: T, index: number) => string;
  subtitle?: (item: T) => string;
  create: () => T;
  addLabel: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(defaultOpen ? 0 : null);
  const update = (i: number, patch: Partial<T>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen((o) => (o === i ? j : o === j ? i : o));
  };
  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${isOpen ? "border-plum-700/25 shadow-[0_20px_50px_-35px_rgba(42,17,57,0.5)]" : "border-[rgba(42,17,57,0.1)]"}`}>
            <div className="flex items-center gap-3 px-4 py-3">
              <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={isOpen}>
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-mist font-mono text-xs text-plum-700">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{title(item, i) || "Untitled"}</span>
                  {subtitle ? <span className="block truncate text-xs text-muted-dark">{subtitle(item)}</span> : null}
                </span>
                <ChevronDown className={`ml-auto size-4 shrink-0 text-muted-dark transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              <div className="flex gap-1">
                <IconBtn label="Move up" onClick={() => move(i, -1)}><ArrowUp className="size-3.5" /></IconBtn>
                <IconBtn label="Move down" onClick={() => move(i, 1)}><ArrowDown className="size-3.5" /></IconBtn>
                <IconBtn
                  label="Delete"
                  danger
                  onClick={() => {
                    if (confirm(`Delete “${title(item, i) || "this item"}”?`)) {
                      onChange(items.filter((_, j) => j !== i));
                      setOpen(null);
                    }
                  }}
                >
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </div>
            {isOpen ? <div className="space-y-5 border-t border-[rgba(42,17,57,0.08)] bg-offwhite/60 p-5">{render(item, (p) => update(i, p), i)}</div> : null}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => {
          onChange([...items, create()]);
          setOpen(items.length);
        }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[rgba(42,17,57,0.2)] bg-white/60 py-4 text-sm font-medium text-plum-700 transition-colors hover:border-plum-700/50 hover:bg-white"
      >
        <Plus className="size-4" /> {addLabel}
      </button>
    </div>
  );
}

export function Card({ title, description, children, actions }: { title: string; description?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-[24px] border border-[rgba(42,17,57,0.08)] bg-white p-6 sm:p-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-ink">{title}</h2>
          {description ? <p className="mt-1 text-sm text-muted-dark">{description}</p> : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
