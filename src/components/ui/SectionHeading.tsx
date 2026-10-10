import type { ReactNode } from "react";
import { MaskHeading } from "./MaskHeading";

type Props = {
  eyebrow?: string;
  lines: ReactNode[];
  intro?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "split";
  as?: "h1" | "h2";
  trigger?: "scroll" | "load";
  id?: string;
  className?: string;
};

export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <p className={`label inline-flex items-center gap-2.5 ${tone === "dark" ? "text-lavender-300" : "text-plum-700"}`}>
      <span aria-hidden className={`size-1.5 rounded-full ${tone === "dark" ? "bg-lavender-300" : "bg-purple-500"}`} />
      {children}
    </p>
  );
}

export function SectionHeading({ eyebrow, lines, intro, tone = "light", align = "left", as = "h2", trigger = "scroll", id, className = "" }: Props) {
  const heading = (
    <MaskHeading
      as={as}
      id={id}
      lines={lines}
      trigger={trigger}
      className={`${as === "h1" ? "text-hero" : "text-display"} font-semibold ${tone === "dark" ? "text-white" : "text-ink"}`}
    />
  );
  if (align === "split") {
    return (
      <div className={`grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end ${className}`}>
        <div className="lg:col-span-7">
          {eyebrow ? <div className="mb-6"><Eyebrow tone={tone}>{eyebrow}</Eyebrow></div> : null}
          {heading}
        </div>
        {intro ? (
          <div data-reveal className={`text-lg leading-relaxed lg:col-span-4 lg:col-start-9 ${tone === "dark" ? "text-muted" : "text-muted-dark"}`}>
            {intro}
          </div>
        ) : null}
      </div>
    );
  }
  return (
    <div className={className}>
      {eyebrow ? <div className="mb-6"><Eyebrow tone={tone}>{eyebrow}</Eyebrow></div> : null}
      {heading}
      {intro ? (
        <div data-reveal className={`mt-6 max-w-2xl text-lg leading-relaxed ${tone === "dark" ? "text-muted" : "text-muted-dark"}`}>
          {intro}
        </div>
      ) : null}
    </div>
  );
}
