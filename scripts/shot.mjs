// Dev helper: screenshot a route at a given viewport after optional scrolling.
// usage: node scripts/shot.mjs <url> <out.png> [width] [height] [scrollY] [waitMs] [--full] [--reduce]
import { chromium } from "playwright";

const [url, out, w = "1440", h = "900", scrollY = "0", wait = "3500", ...flags] = process.argv.slice(2);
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
await page.waitForTimeout(Number(wait));
if (Number(scrollY)) {
  // step the scroll so scrubbed timelines and Lenis catch up
  const steps = 12;
  for (let i = 1; i <= steps; i++) {
    await page.mouse.wheel(0, Number(scrollY) / steps);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1200);
}
await page.screenshot({ path: out, fullPage: flags.includes("--full") });
if (errors.length) console.log("ERRORS:\n" + errors.join("\n"));
console.log("scrollWidth", await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
await browser.close();
