import type { SVGProps } from "react";

/**
 * AR monogram on a 40×40 grid: a ligature where the A's apex is the top of the R's stem.
 * Also drawn by the OG image and scripts/generate-icons.mjs (favicons) — keep them in sync.
 */
export const AR_MARK_PATHS = ["M5 36 L22 4 V36", "M10.3 26 H22", "M22 4 H28.5 a8 8 0 0 1 0 16 H22", "M27.5 20 L36 36"];

export function ARMark({ title = "Abdul Rafay", ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    // Intrinsic width/height keep the mark small if CSS hasn't loaded (crawler screenshots, reader modes).
    <svg viewBox="0 0 40 40" width="40" height="40" fill="none" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} {...props}>
      {title ? <title>{title}</title> : null}
      <g stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        {AR_MARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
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
      <ARMark title="" className="size-[19px]" />
    </span>
  );
}
