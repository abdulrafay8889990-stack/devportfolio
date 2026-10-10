import type { SVGProps } from "react";

/** Original AR monogram: a geometric "A" whose right stroke becomes the stem of the "R". */
export function ARMark({ title = "Abdul Rafay", ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg viewBox="0 0 40 32" fill="none" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} {...props}>
      {title ? <title>{title}</title> : null}
      <g stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 29 L13 3 L23 29" />
        <path d="M7.6 19.5 H18.4" />
        <path d="M23 29 V3 H30 a6.5 6.5 0 0 1 0 13 H23" />
        <path d="M28.5 16 L36.5 29" />
      </g>
    </svg>
  );
}

/** The mark inside a rounded tile — used for the logo and the loader. */
export function ARLogo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`relative inline-grid size-9 place-items-center overflow-hidden rounded-[11px] bg-gradient-primary text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] ${className}`}
    >
      <ARMark title="" className="h-[15px] w-auto" />
    </span>
  );
}
