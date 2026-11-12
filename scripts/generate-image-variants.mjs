// Creates the 800px-wide "<name>-800.{webp,avif}" variants that ProjectPicture lists in its srcset,
// so phones download a small image instead of the full 1440–1600px screenshot.
// Safe to re-run: existing variants are skipped. New dashboard uploads create their own variants.
import sharp from "sharp";
import { access, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIRS = ["public/projects", "public/awards"].map((d) => path.join(ROOT, d));
export const VARIANT_WIDTH = 800;

async function* walk(dir) {
  let entries = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else if (e.name.endsWith(".webp") && !e.name.endsWith(`-${VARIANT_WIDTH}.webp`)) yield full;
  }
}

const exists = (p) => access(p).then(() => true, () => false);

let made = 0;
for (const dir of DIRS) {
  for await (const file of walk(dir)) {
    const base = file.slice(0, -".webp".length);
    const out = `${base}-${VARIANT_WIDTH}`;
    if (await exists(`${out}.webp`)) continue;
    const { width } = await sharp(file).metadata();
    if (!width || width <= VARIANT_WIDTH) continue;
    const img = sharp(file).resize({ width: VARIANT_WIDTH });
    await img.clone().webp({ quality: 80 }).toFile(`${out}.webp`);
    await img.clone().avif({ quality: 55 }).toFile(`${out}.avif`);
    made++;
    console.log(`created ${path.relative(ROOT, out)}`);
  }
}
console.log(`${made} variant${made === 1 ? "" : "s"} created`);
