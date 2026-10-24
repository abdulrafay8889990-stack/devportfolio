// Captures real screenshots of each live project (desktop + mobile) and writes optimised WebP/AVIF.
// If a site blocks headless capture, its existing screenshot in public/projects is kept.
//   node scripts/capture-projects.mjs [slug…]            desktop (+ mobile where one is set)
//   node scripts/capture-projects.mjs --mobile [slug…]   mobile only, and records it in data/projects.json
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const OUT = fileURLToPath(new URL("../public/projects/", import.meta.url));
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const data = JSON.parse(await readFile(path.join(ROOT, "data", "projects.json"), "utf8"));
const projects = data.projects
  .filter((project) => project.liveUrl)
  .map((project) => ({
    slug: project.slug,
    url: project.liveUrl,
    mobile: Boolean(project.images.mobile),
  }));

const mobileOnly = process.argv.includes("--mobile");
const only = process.argv.slice(2).filter((a) => a !== "--mobile");
const captured = [];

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
    const desktop = ["desktop", { width: 1440, height: 900 }, false, 1600];
    const mobile = ["mobile", { width: 390, height: 844 }, true, 780];
    const captures = mobileOnly ? [mobile] : [desktop, ...(p.mobile ? [mobile] : [])];
    for (const [name, viewport, isMobile, width] of captures) {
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
    captured.push(p.slug);
    console.log(`✓ ${p.slug} captured live`);
  } catch (err) {
    console.warn(`! ${p.slug} live capture failed (${err.message}); skipped`);
  }
  if (!ok) console.warn(`  keeping the existing screenshot for ${p.slug}`);
}
await browser.close();

if (mobileOnly && captured.length) {
  for (const project of data.projects)
    if (captured.includes(project.slug)) project.images.mobile = { src: `/projects/${project.slug}/mobile`, width: 780, height: 1688 };
  await writeFile(path.join(ROOT, "data", "projects.json"), JSON.stringify(data, null, 2) + "\n");
  console.log(`Recorded mobile views for ${captured.length} project(s) in data/projects.json`);
}
