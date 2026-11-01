"use client";

import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, Check, Loader2, RotateCcw } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { useContent } from "@/components/ContentProvider";

export type FormStatus = "idle" | "submitting" | "success" | "error";
type Values = { name: string; email: string; company: string; projectType: string; budget: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

export const projectTypes = ["Web application", "Frontend / UI", "Backend / API", "E-commerce", "CMS / WordPress", "Role / Opportunity", "Other"];
const ease = [0.22, 1, 0.36, 1] as const;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (!v.projectType) e.projectType = "Choose what this is about.";
  if (v.message.trim().length < 10) e.message = "A few more words, please (at least 10 characters).";
  return e;
}

const fieldBase =
  "peer w-full rounded-2xl border bg-white px-4 pt-6 pb-2.5 text-[16px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder-transparent " +
  "focus:border-purple-500 focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-purple-500)_14%,transparent)]";

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      {children}
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-2 left-4 text-[12px] font-medium text-muted-dark transition-colors peer-focus:text-plum-700"
      >
        {label}
        {optional ? <span className="ml-1 font-normal text-muted">(optional)</span> : null}
      </label>
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-1.5 flex items-center gap-1.5 pl-1 text-sm text-[#b42357]"
          >
            <AlertCircle aria-hidden className="size-3.5" />
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

class SubmitError extends Error {
  constructor(
    message: string,
    public fieldErrors: Errors = {},
  ) {
    super(message);
  }
}

/** Posts to the SMTP-backed route handler (src/app/api/contact/route.ts). */
async function submitMessage(values: Values, honeypot: string) {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, website: honeypot }),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fieldErrors?: Errors };
  if (!res.ok || !data.ok) throw new SubmitError(data.error || `Request failed (${res.status})`, data.fieldErrors);
}

export function ContactForm({ onStatus }: { onStatus?: (s: FormStatus) => void }) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const [values, setValues] = useState<Values>({ name: "", email: "", company: "", projectType: "", budget: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [status, setStatusState] = useState<FormStatus>("idle");
  const [serverError, setServerError] = useState("");
  const { profile } = useContent();
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const setStatus = (s: FormStatus) => {
    setStatusState(s);
    onStatus?.(s);
  };

  const update = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched) setErrors(validate(next));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    const errs = validate(values);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("submitting");
    setServerError("");
    try {
      await submitMessage(values, honeypot.current?.value ?? "");
      setStatus("success");
      requestAnimationFrame(() => successRef.current?.focus());
    } catch (err) {
      if (err instanceof SubmitError && Object.keys(err.fieldErrors).length) setErrors(err.fieldErrors);
      setServerError(err instanceof Error ? err.message : "");
      setStatus("error");
    }
  }

  const reset = () => {
    setValues({ name: "", email: "", company: "", projectType: "", budget: "", message: "" });
    setErrors({});
    setTouched(false);
    setStatus("idle");
  };

  const aria = (k: keyof Values) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${id(k)}-error` : undefined,
  });
  const border = (k: keyof Values) => (errors[k] ? "border-[#b42357]/60" : "border-[rgba(20,20,23,0.14)]");

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="success"
            ref={successRef}
            tabIndex={-1}
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease }}
            className="flex min-h-[520px] flex-col items-start justify-center rounded-[28px] bg-white p-8 outline-none sm:p-12"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-gradient-primary text-white shadow-[0_20px_40px_-15px_color-mix(in_srgb,var(--color-plum-700)_80%,transparent)]">
              <Check aria-hidden className="size-6" strokeWidth={2.5} />
            </span>
            <h2 className="mt-8 text-[clamp(2rem,4vw,3rem)] leading-none font-semibold tracking-[-0.04em] text-ink">Message received.</h2>
            <p className="mt-4 text-lg text-muted-dark">I’ll get back to you soon.</p>
            <button type="button" onClick={reset} className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-plum-700 underline-offset-4 hover:underline">
              <RotateCcw aria-hidden className="size-4" /> Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            noValidate
            onSubmit={onSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="rounded-[28px] border border-[rgba(20,20,23,0.08)] bg-offwhite/80 p-5 sm:p-8"
            aria-describedby={`${uid}-note`}
          >
            <p className="hidden" aria-hidden>
              <label>
                Don’t fill this out: <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id={id("name")} label="Name" error={errors.name}>
                <input id={id("name")} name="name" autoComplete="name" placeholder="Name" value={values.name} onChange={update("name")} className={`${fieldBase} ${border("name")}`} {...aria("name")} required />
              </Field>
              <Field id={id("email")} label="Email" error={errors.email}>
                <input id={id("email")} name="email" type="email" inputMode="email" autoComplete="email" placeholder="Email" value={values.email} onChange={update("email")} className={`${fieldBase} ${border("email")}`} {...aria("email")} required />
              </Field>
              <Field id={id("company")} label="Company / Organization" optional>
                <input id={id("company")} name="company" autoComplete="organization" placeholder="Company" value={values.company} onChange={update("company")} className={`${fieldBase} ${border("company")}`} />
              </Field>
              <Field id={id("projectType")} label="Project type" error={errors.projectType}>
                <select id={id("projectType")} name="projectType" value={values.projectType} onChange={update("projectType")} className={`${fieldBase} ${border("projectType")} appearance-none bg-[url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%23562868' stroke-width='1.8'><path d='M2 4.5l4 4 4-4'/></svg>")] bg-[length:12px] bg-[position:right_1rem_center] bg-no-repeat pr-10 ${values.projectType ? "" : "text-muted-dark"}`} {...aria("projectType")} required>
                  <option value="" disabled>
                    Select one…
                  </option>
                  {projectTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field id={id("budget")} label="Budget" optional>
                  <input id={id("budget")} name="budget" placeholder="Budget" value={values.budget} onChange={update("budget")} className={`${fieldBase} ${border("budget")}`} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field id={id("message")} label="Message" error={errors.message}>
                  <textarea id={id("message")} name="message" rows={6} placeholder="Message" value={values.message} onChange={update("message")} className={`${fieldBase} ${border("message")} resize-y pt-7`} {...aria("message")} required />
                </Field>
              </div>
            </div>

            <AnimatePresence>
              {status === "error" ? (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-5 overflow-hidden rounded-2xl border border-[#b42357]/25 bg-[#b42357]/[0.06] px-5 py-4 text-sm text-ink"
                >
                  <p className="font-semibold">The message couldn’t be sent.</p>
                  {serverError && serverError !== "The message couldn't be sent." ? <p className="mt-1 text-muted-dark">{serverError}</p> : null}
                  <p className="mt-1 text-muted-dark">
                    Please try again in a moment, or email{" "}
                    <a href={`mailto:${profile.email}`} className="font-medium text-plum-700 underline underline-offset-2">
                      {profile.email}
                    </a>{" "}
                    directly.
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p id={`${uid}-note`} className="text-sm text-muted-dark">
                Fields marked optional can be left empty.
              </p>
              <button
                type="submit"
                disabled={status === "submitting"}
                className="group/btn inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-ink px-7 font-medium text-white shadow-[0_14px_36px_-14px_rgba(20,20,23,0.8)] transition-[background-color,translate,scale] duration-200 hover:-translate-y-[1.5px] hover:bg-plum-900 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80"
              >
                {status === "submitting" ? (
                  <>
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    {status === "error" ? "Try again" : "Send message"}
                    <ArrowRight aria-hidden className="size-4 transition-transform group-hover/btn:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
