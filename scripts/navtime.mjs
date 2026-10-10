// Measures client-side navigation time: click a nav link → new page's <h1> visible and transition done.
// usage: node scripts/navtime.mjs <baseUrl> [rounds]
import { chromium } from "playwright";
const B = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const rounds = Number(process.argv[3] || 1);
const browser = await chromium.launch({ args: process.env.REAL_GPU ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const t0 = Date.now();
await page.goto(B + "/", { waitUntil: "load" });
console.log(`initial load: ${Date.now() - t0}ms`);
await page.waitForTimeout(Number(process.env.WAIT || 1500));
const routes = ["/about", "/projects", "/experience", "/skills", "/contact", "/"];
const totals = {};
for (let r = 0; r < rounds; r++) {
  for (const href of routes) {
    const start = Date.now();
    await page.locator(`#site-nav a[href="${href}"]`).first().click();
    await page.waitForURL(B + href);
    await page.waitForFunction(() => {
      const root = document.getElementById("page-root");
      const h1 = document.querySelector("main h1");
      if (!root || !h1) return false;
      return getComputedStyle(root).opacity === "1" && h1.getBoundingClientRect().height > 0;
    }, null, { timeout: 30000 });
    const ms = Date.now() - start;
    (totals[href] ||= []).push(ms);
    await page.waitForTimeout(700);
  }
}
for (const [k, v] of Object.entries(totals)) console.log(`${k.padEnd(12)} ${v.map((x) => x + "ms").join("  ")}`);
await browser.close();
