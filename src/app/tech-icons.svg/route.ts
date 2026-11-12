import { iconSprite } from "@/components/ui/Icons";

export const dynamic = "force-static";

/**
 * One cached SVG sprite with every technology and social glyph. Pages reference symbols with
 * <use href="/tech-icons.svg#t-react"> instead of inlining the paths — the home page alone repeated
 * ~200 kB of identical icon paths in its HTML (and again in the RSC payload).
 */
export function GET() {
  return new Response(iconSprite(), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
