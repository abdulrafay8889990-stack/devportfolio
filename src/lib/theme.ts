import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { z } from "zod";
import { readFile, writeFile } from "./storage";

/**
 * Appearance / theme palette.
 *
 * These seven semantic colours are edited from the dashboard "Appearance"
 * page and persisted to data/theme.json. On every request the root layout
 * serialises them into a :root style override (see themeCss below) that wins
 * the cascade over the grayscale defaults compiled from globals.css, so the
 * whole site re-themes without touching any component.
 */
const hex = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Use a hex colour like #1a1a1a")
  .transform((v) => v.toLowerCase());

export const themeSchema = z.object({
  // Headings, primary buttons and strong accents (links, selection, focus).
  primary: hex.default("#18181b"),
  // Secondary / soft accent — highlights, icons and details on dark panels.
  accent: hex.default("#a1a1aa"),
  // Main text colour (body copy and headings).
  text: hex.default("#0a0a0a"),
  // Page background.
  background: hex.default("#fafafa"),
  // Light card / panel surface.
  surface: hex.default("#f4f4f5"),
  // Muted / secondary text.
  muted: hex.default("#57575c"),
  // Dark sections (hero, footer, cinematic blocks).
  dark: hex.default("#111113"),
});

export type Theme = z.infer<typeof themeSchema>;

export const defaultTheme: Theme = themeSchema.parse({});

/** Friendly metadata for the dashboard colour pickers. */
export const themeFields: { key: keyof Theme; label: string; hint: string }[] = [
  { key: "primary", label: "Primary color", hint: "Headings, primary buttons, links, selection and focus rings." },
  { key: "accent", label: "Secondary / accent", hint: "Hover states, soft highlights, icons and details on dark panels." },
  { key: "text", label: "Text color", hint: "Body copy and headings on light backgrounds." },
  { key: "background", label: "Page background", hint: "The main light background used across portfolio pages." },
  { key: "surface", label: "Card surface", hint: "Cards, panels and inset surfaces." },
  { key: "muted", label: "Muted text", hint: "Secondary text, captions and metadata." },
  { key: "dark", label: "Dark background", hint: "Hero, footer and cinematic dark sections." },
];

const FILE = "data/theme.json";

function parse(raw: string): Theme {
  try {
    return themeSchema.parse(JSON.parse(raw));
  } catch {
    return defaultTheme;
  }
}

/** Read the saved theme for SSR (falls back to defaults if the file is missing). */
export const getTheme = cache(async (): Promise<Theme> => {
  try {
    const raw = await fs.readFile(path.join(process.cwd(), FILE), "utf8");
    return parse(raw);
  } catch {
    return defaultTheme;
  }
});

/** Read through the storage adapter — used by the dashboard API (GitHub or disk). */
export async function readThemeFresh(): Promise<Theme> {
  try {
    return parse((await readFile(FILE)).toString("utf8"));
  } catch {
    return defaultTheme;
  }
}

export async function writeTheme(data: unknown): Promise<Theme> {
  const parsed = themeSchema.parse(data);
  await writeFile(FILE, JSON.stringify(parsed, null, 2) + "\n", "theme: update appearance via dashboard");
  return parsed;
}

/** `#rrggbb` + alpha (0–1) → `rgba(r, g, b, a)`. Accepts 3- or 6-digit hex. */
function rgba(h: string, a: number): string {
  let s = h.replace("#", "");
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  const n = parseInt(s, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/**
 * Serialise a theme into a :root override. These variables are the same ones
 * globals.css compiles from @theme, so redefining them here (injected after the
 * stylesheet) re-colours every Tailwind token class, including /alpha variants.
 */
export function themeCss(t: Theme): string {
  const decls: Record<string, string> = {
    // Strong accent family → primary.
    "--color-purple-500": t.primary,
    "--color-accent": t.primary,
    "--color-plum-700": t.primary,
    // Soft accent → accent.
    "--color-lavender-300": t.accent,
    // Text.
    "--color-ink": t.text,
    // Backgrounds & surfaces.
    "--color-offwhite": t.background,
    "--color-mist": t.surface,
    "--color-haze": t.surface,
    "--color-grey": t.surface,
    // Muted text.
    "--color-muted": t.muted,
    "--color-muted-dark": t.muted,
    // Dark blocks.
    "--color-plum-900": t.dark,
    "--color-violet-800": t.dark,
    "--color-surface": t.dark,
    "--color-elevated": t.dark,
    "--color-card-dark": t.dark,
    // Gradients used by primary buttons and the home hero.
    "--gradient-primary": `linear-gradient(135deg, ${t.dark} 0%, ${t.primary} 100%)`,
    "--gradient-hero": `radial-gradient(circle at 65% 40%, ${rgba(t.primary, 0.28)}, ${rgba(t.dark, 0.16)} 35%, ${t.text} 72%)`,
    "--gradient-light": `linear-gradient(180deg, ${t.background} 0%, ${t.surface} 100%)`,
    "--gradient-1": `linear-gradient(180deg, ${t.background} 0%, ${t.accent} 100%)`,
    "--gradient-2": `linear-gradient(180deg, ${t.accent} 0%, ${t.primary} 52%, ${t.dark} 100%)`,
    "--gradient-3": `linear-gradient(180deg, ${t.primary} 0%, ${t.dark} 100%)`,
    "--gradient-4": `linear-gradient(180deg, ${t.dark} 0%, ${t.text} 100%)`,
  };
  const body = Object.entries(decls)
    .map(([k, v]) => `${k}:${v};`)
    .join("");
  // `:root:root` (specificity 0,2,0) beats the single-`:root` defaults from the
  // compiled stylesheet regardless of which tag the browser sees last.
  return `:root:root{${body}}`;
}
