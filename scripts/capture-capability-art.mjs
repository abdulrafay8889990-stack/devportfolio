// Photographs the three 3D capability objects (Home → "What I Do") as transparent WebP images.
// Phones and low-power devices show these snapshots instead of running WebGL; desktops keep the live scene.
// usage: start the site (npm run build && npm start), then: node scripts/capture-capability-art.mjs [baseUrl]
// Re-run whenever the 3D objects in src/components/three/CapabilityObjects.tsx change.
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const OUT = fileURLToPath(new URL("../public/images/capabilities/", import.meta.url));
const KINDS = ["fullstack", "ai", "cms"];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
// Reduced motion: no intro loader, no reveal tweens and no frame-rate probe — the scene renders still.
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await ctx.addInitScript(() => {
  try {
    sessionStorage.setItem("ar-loaded", "1");
    localStorage.setItem("ar-lite-v2", "0");
  } catch {}
});
const page = await ctx.newPage();
await page.goto(`${BASE}/?capture-3d`, { waitUntil: "networkidle" });
await page.evaluate(() => document.getElementById("capabilities")?.scrollIntoView({ block: "center" }));
await page.waitForFunction(() => document.querySelector("#capabilities canvas"), null, { timeout: 30000 });
// Transparent page so only the objects end up in the image.
await page.addStyleTag({
  content: `html,body,#capabilities,#capabilities li,#capabilities li *{background:transparent!important;border-color:transparent!important;box-shadow:none!important}
            #capabilities li p,#capabilities li h3,#site-nav,header,footer,section:not(#capabilities),.grain{visibility:hidden!important}`,
});
await page.waitForTimeout(2500);

for (const kind of KINDS) {
  const el = page.locator(`[data-cap-art="${kind}"]`);
  await el.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
  await page.waitForTimeout(800);
  const png = await el.screenshot({ omitBackground: true });
  const file = path.join(OUT, `${kind}.webp`);
  const info = await sharp(png).webp({ quality: 88, alphaQuality: 90 }).toFile(file);
  console.log(`saved ${path.relative(process.cwd(), file)} (${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB)`);
}
await browser.close();
