// Captures real screenshots of each live project (desktop + mobile) and writes optimised WebP/AVIF.
// If a site blocks headless capture, its existing screenshot in public/projects is kept.
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const OUT = fileURLToPath(new URL("../public/projects/", import.meta.url));

const projects = [
  { slug: "gfx-portfolio", url: "https://gfx-x-developer.github.io/saeed-portfolio/" },
  { slug: "threadwear", url: "https://threadswear.netlify.app/" },
  { slug: "chic-lighting", url: "https://chic-lighting1.netlify.app/" },
  { slug: "anmol-tech", url: "https://anmoltech.pk/" },
  { slug: "jenny-store", url: "https://jenny.free.nf/" },
  { slug: "furniture-store", url: "https://furnitures1.netlify.app/" },
];

const only = process.argv.slice(2);

async function write(buf, dir, name, width) {
  const img = sharp(buf).resize({ width, withoutEnlargement: true });
  await img.clone().webp({ quality: 80 }).toFile(path.join(dir, `${name}.webp`));
  await img.clone().avif({ quality: 55 }).toFile(path.join(dir, `${name}.avif`));
}

async function looksBlocked(page) {
  const text = (await page.evaluate(() => document.body?.innerText ?? "")).toLowerCase();
  return /checking your browser|enable javascript|aes\.js|just a moment|access denied/.test(text) || text.trim().length < 20;
}

const browser = await chromium.launch();
for (const p of projects) {
  if (only.length && !only.includes(p.slug)) continue;
  const dir = path.join(OUT, p.slug);
  await mkdir(dir, { recursive: true });
  let ok = false;
  try {
    for (const [name, viewport, isMobile, width] of [
      ["desktop", { width: 1440, height: 900 }, false, 1600],
      ["mobile", { width: 390, height: 844 }, true, 780],
    ]) {
      const ctx = await browser.newContext({ viewport, deviceScaleFactor: isMobile ? 2 : 1, isMobile, hasTouch: isMobile });
      const page = await ctx.newPage();
      await page.goto(p.url, { waitUntil: "networkidle", timeout: 45000 }).catch(() => {});
      await page.waitForTimeout(2500);
      if (await looksBlocked(page)) {
        await ctx.close();
        throw new Error("blocked or empty");
      }
      const buf = await page.screenshot({ type: "png" });
      await write(buf, dir, name, width);
      await ctx.close();
    }
    ok = true;
    console.log(`✓ ${p.slug} captured live`);
  } catch (err) {
    console.warn(`! ${p.slug} live capture failed (${err.message}); skipped`);
  }
  if (!ok) console.warn(`  keeping the existing screenshot for ${p.slug}`);
}
await browser.close();
