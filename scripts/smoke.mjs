// End-to-end smoke test against a running server (default http://localhost:3000).
// usage: node scripts/smoke.mjs [baseUrl] [--browsers=chromium,firefox,webkit] [--quick]
import { chromium, firefox, webkit } from "playwright";

const args = process.argv.slice(2);
const BASE = (args.find((a) => !a.startsWith("--")) ?? "http://localhost:3000").replace(/\/$/, "");
const browsersArg = args.find((a) => a.startsWith("--browsers="))?.split("=")[1] ?? "chromium";
const quick = args.includes("--quick");
const engines = { chromium, firefox, webkit };

const ROUTES = ["/", "/about", "/projects", "/projects/threadwear", "/projects/anmol-tech", "/projects/lead-scraper", "/experience", "/skills", "/contact", "/resume"];
const WIDTHS = quick ? [390, 1440] : [375, 390, 430, 768, 1024, 1280, 1440, 1920];
const IGNORED_CONSOLE = [/Download the React DevTools/, /\[Fast Refresh\]/, /\[HMR\]/, /GPU stall/, /WebGL/i, /THREE\.WebGLRenderer/];

let failures = 0;
const fail = (msg) => {
  failures++;
  console.log(`  ✕ ${msg}`);
};
const pass = (msg) => console.log(`  ✓ ${msg}`);
const check = (ok, passMsg, failMsg) => (ok ? pass(passMsg) : fail(failMsg));

async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) {
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(600);
}

for (const name of browsersArg.split(",")) {
  const engine = engines[name];
  console.log(`\n=== ${name} ===`);
  const browser = await engine.launch(name === "chromium" ? { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } : {});

  // 1) Every route × every width: loads, no console errors, no horizontal overflow.
  for (const width of name === "chromium" ? WIDTHS : [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && !IGNORED_CONSOLE.some((r) => r.test(m.text())) && errors.push(m.text()));
    for (const route of ROUTES) {
      errors.length = 0;
      const res = await page.goto(BASE + route, { waitUntil: "networkidle" });
      if (!res || res.status() !== 200) fail(`${route} @${width} → HTTP ${res?.status()}`);
      await page.waitForTimeout(1500);
      await scrollThrough(page);
      const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      if (sw > iw) fail(`${route} @${width}: horizontal overflow (${sw} > ${iw})`);
      if (errors.length) fail(`${route} @${width}: console errors → ${[...new Set(errors)].join(" | ").slice(0, 400)}`);
    }
    pass(`${ROUTES.length} routes @${width}px checked`);
    await ctx.close();
  }

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // 2) 404 renders the custom scene with a 404 status.
  const nf = await page.goto(BASE + "/this-route-does-not-exist", { waitUntil: "networkidle" });
  const has404 = await page.getByText("was never deployed.").count();
  check(nf?.status() === 404 && has404, "custom 404 renders with status 404", `404 page: status ${nf?.status()}, copy found ${has404}`);

  if (name === "chromium") {
    // 3) Internal links resolve.
    const hrefs = new Set();
    for (const route of ROUTES) {
      await page.goto(BASE + route, { waitUntil: "domcontentloaded" });
      (await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute("href")))).forEach((h) => hrefs.add(h.split("#")[0]));
    }
    for (const h of hrefs) {
      const r = await page.request.get(BASE + h);
      if (r.status() !== 200) fail(`link ${h} → ${r.status()}`);
    }
    pass(`${hrefs.size} internal links resolve`);

    // 4) Route transitions don't leak ScrollTriggers.
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const count = () => page.evaluate(() => window.__ScrollTrigger?.getAll().length ?? -1);
    const first = await count();
    for (let i = 0; i < 3; i++) {
      await page.locator('#site-nav a[href="/projects"]').click();
      await page.waitForURL("**/projects");
      await page.waitForTimeout(900);
      await page.locator('#site-nav a[href="/"]').first().click();
      await page.waitForURL(BASE + "/");
      await page.waitForTimeout(1500);
    }
    // Some triggers are created a beat after mount — let the count settle before comparing.
    let after = await count();
    for (let i = 0; i < 10 && after !== first; i++) {
      await page.waitForTimeout(300);
      after = await count();
    }
    check(after === first, `no ScrollTrigger leak after 3 round trips (${first} → ${after})`, `ScrollTrigger count changed ${first} → ${after}`);
    const visible = await page.evaluate(() => {
      const root = document.getElementById("page-root");
      return root ? getComputedStyle(root).opacity : "missing";
    });
    check(visible === "1", "page visible after client navigation", `page-root opacity after navigation: ${visible}`);

    // 5) Project filters update the grid and the URL.
    await page.goto(BASE + "/projects", { waitUntil: "networkidle" });
    const commerceFilter = page.getByRole("button", { name: /^E-Commerce/ });
    const commerceLabel = await commerceFilter.innerText();
    const expectedCards = Number(commerceLabel.match(/(\d+)\s*$/)?.[1] ?? 0);
    await commerceFilter.click();
    // Exit animations run before removed cards leave the DOM — poll until the grid settles.
    let cards = -1;
    for (let i = 0; i < 20 && cards !== expectedCards; i++) {
      await page.waitForTimeout(300);
      cards = await page.locator("main ul > li article").count();
    }
    check(
      page.url().includes("filter=E-Commerce") && cards === expectedCards,
      `filter E-Commerce has ${expectedCards} cards and URL synced`,
      `filter: url=${page.url()} cards=${cards}`,
    );

    // 6) Contact form: validation errors, then submission round trip.
    await page.goto(BASE + "/contact", { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: /send message/i }).click();
    const invalid = await page.locator('[aria-invalid="true"]').count();
    check(invalid >= 3, `empty submit shows ${invalid} field errors`, `expected validation errors, got ${invalid}`);
    await page.getByLabel("Name").fill("Smoke Test");
    await page.getByLabel("Email").fill("smoke@example.com");
    await page.getByLabel("Project type").selectOption("Web application");
    await page.getByLabel("Message").fill("Automated smoke test message.");
    await page.getByRole("button", { name: /send message/i }).click();
    await Promise.race([
      page.getByText("Message received.").waitFor({ state: "visible", timeout: 12000 }).catch(() => null),
      page.getByText("The message couldnâ€™t be sent.").waitFor({ state: "visible", timeout: 12000 }).catch(() => null),
    ]);
    const ok = await page.getByText("Message received.").count();
    const err = await page.getByText("The message couldn’t be sent.").count();
    if (ok) pass("contact form → success state");
    else if (err) pass("contact form → server-error state (expected when SMTP isn’t configured)");
    else fail("contact form reached neither success nor error state");
  }
  await ctx.close();

  // 7) Reduced motion: all content visible without scrolling animations.
  const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const rpage = await rctx.newPage();
  await rpage.goto(BASE + "/", { waitUntil: "networkidle" });
  await rpage.waitForTimeout(1200);
  const hidden = await rpage.evaluate(() =>
    [...document.querySelectorAll("[data-reveal], [data-intro], h1, h2")].filter((el) => {
      const cs = getComputedStyle(el);
      return cs.visibility === "hidden" || Number(cs.opacity) < 0.5;
    }).length,
  );
  check(hidden === 0, "reduced motion: no hidden content on home", `reduced motion: ${hidden} elements hidden`);
  await rctx.close();
  await browser.close();
}

console.log(failures ? `\n${failures} failure(s)` : "\nAll smoke checks passed");
process.exit(failures ? 1 : 0);
