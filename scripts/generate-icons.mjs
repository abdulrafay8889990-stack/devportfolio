// Generates the favicon / app-icon set from the AR monogram.
// Keep MARK_PATHS in sync with AR_MARK_PATHS in src/components/ui/ARMark.tsx.
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const APP = path.join(ROOT, "src", "app");
const PUBLIC_ICONS = path.join(ROOT, "public", "icons");

// Ligature on a 40×40 grid: the A's apex is the top of the R's stem.
const MARK_PATHS = ["M5 36 L22 4 V36", "M10.3 26 H22", "M22 4 H28.5 a8 8 0 0 1 0 16 H22", "M27.5 20 L36 36"];

const mark = (strokeWidth) =>
  `<g fill="none" stroke="#fff" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${MARK_PATHS.map((d) => `<path d="${d}"/>`).join("")}</g>`;

const BG = `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#27272a"/><stop offset="1" stop-color="#09090b"/></linearGradient>`;

/** Rounded tile with a hairline edge so it reads on both light and dark browser tabs. */
const tile = ({ pad, strokeWidth }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>${BG}</defs>` +
  `<rect width="64" height="64" rx="15" fill="url(#g)"/>` +
  `<rect x=".75" y=".75" width="62.5" height="62.5" rx="14.25" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.5"/>` +
  `<g transform="translate(${pad} ${pad}) scale(${(64 - 2 * pad) / 40})">${mark(strokeWidth)}</g></svg>`;

/** Full-bleed square: iOS and Android maskable icons apply their own corner shape. */
const square = ({ pad, strokeWidth }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>${BG}</defs><rect width="64" height="64" fill="url(#g)"/>` +
  `<g transform="translate(${pad} ${pad}) scale(${(64 - 2 * pad) / 40})">${mark(strokeWidth)}</g></svg>`;

const SMALL = tile({ pad: 12, strokeWidth: 6 }); // bolder strokes survive 16–48px
const LARGE = tile({ pad: 13, strokeWidth: 5 });

const png = (svg, size) => sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** ICO container holding PNG frames (supported by every current browser and crawler). */
function ico(frames) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = 6 + 16 * frames.length;
  const entries = frames.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...frames.map((f) => f.data)]);
}

await mkdir(PUBLIC_ICONS, { recursive: true });

await writeFile(path.join(APP, "icon.svg"), SMALL + "\n");
await writeFile(path.join(APP, "favicon.ico"), ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(SMALL, size) })))));
await writeFile(path.join(APP, "apple-icon.png"), await png(square({ pad: 15, strokeWidth: 5 }), 180));
await writeFile(path.join(PUBLIC_ICONS, "icon-192.png"), await png(LARGE, 192));
await writeFile(path.join(PUBLIC_ICONS, "icon-512.png"), await png(LARGE, 512));
// Maskable: keep the mark inside the central 80% safe zone.
await writeFile(path.join(PUBLIC_ICONS, "icon-maskable-512.png"), await png(square({ pad: 17, strokeWidth: 5 }), 512));

console.log("Icons written: src/app/{icon.svg,favicon.ico,apple-icon.png}, public/icons/*.png");
