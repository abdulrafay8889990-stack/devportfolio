// Dev helper: scroll a page like a visitor and capture viewport frames.
// usage: node scripts/tour.mjs <url> <outDir> [width] [height] [frames] [--reduce]
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const [url, outDir, w = "1440", h = "900", frames = "14", ...flags] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await browser.newContext({
  viewport: { width: Number(w), height: Number(h) },
  reducedMotion: flags.includes("--reduce") ? "reduce" : "no-preference",
});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(4200);
const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const n = Number(frames);
let y = 0;
for (let i = 0; i < n; i++) {
  const target = Math.round((total * i) / (n - 1));
  while (y < target) {
    const step = Math.min(220, target - y);
    await page.mouse.wheel(0, step);
    y += step;
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(1300);
  await page.screenshot({ path: path.join(outDir, `f${String(i).padStart(2, "0")}.png`) });
}
const overflow = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
console.log("scrollHeight", total, "overflow", overflow);
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
