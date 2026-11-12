import type { ReactNode } from "react";

/**
 * Infinite CSS marquee (compositor-only transform, no JS per frame). The list is rendered twice and
 * the track slides by -50% (the trailing pr-3 matches gap-3), so the loop is seamless. Pauses on hover; under reduced motion the
 * caller's `fallback` (or a wrapped copy of the items) is shown instead.
 */
export function Marquee<T>({
  items,
  render,
  itemKey,
  reverse = false,
  duration = 40,
  label,
  className = "",
  fallback,
}: {
  items: T[];
  render: (item: T) => ReactNode;
  itemKey: (item: T) => string;
  reverse?: boolean;
  /** Seconds for one full loop. */
  duration?: number;
  label?: string;
  className?: string;
  fallback?: ReactNode;
}) {
  if (!items.length) return null;
  // Short lists are repeated so one copy is always wider than the viewport.
  const copies = Math.max(1, Math.ceil(10 / items.length));
  const row = Array.from({ length: copies }, () => items).flat();

  return (
    <>
      <div
        className={`group/marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_7%,black_93%,transparent)] motion-reduce:hidden ${className}`}
        aria-label={label}
        role={label ? "region" : undefined}
      >
        <ul
          className={`flex w-max animate-marquee gap-3 py-1 pr-3 group-hover/marquee:[animation-play-state:paused] ${reverse ? "[animation-direction:reverse]" : ""}`}
          style={{ ["--marquee-duration" as string]: `${duration}s` }}
        >
          {[0, 1].map((half) =>
            row.map((item, i) => (
              <li key={`${half}-${i}-${itemKey(item)}`} aria-hidden={half === 1 || i >= items.length} className="shrink-0">
                {render(item)}
              </li>
            )),
          )}
        </ul>
      </div>
      {fallback ? <div className="hidden motion-reduce:block">{fallback}</div> : null}
    </>
  );
}
