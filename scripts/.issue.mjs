import { chromium } from "playwright";
const B = process.argv[2];
const b = await chromium.launch();
for (const [w, h] of [[412, 823], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const logs = [];
  p.on("console", (m) => (m.type() === "error" || m.type() === "warning") && logs.push(`${m.type()}: ${m.text().slice(0, 300)}`));
  p.on("pageerror", (e) => logs.push("pageerror: " + String(e).slice(0, 300)));
  for (const r of ["/", "/about", "/contact", "/resume", "/projects", "/skills", "/experience", "/projects/threadwear"]) {
    logs.length = 0;
    await p.goto(B + r, { waitUntil: "networkidle" }).catch(() => {});
    await p.waitForTimeout(2500);
    const issue = await p.evaluate(() => {
      const host = document.querySelector("nextjs-portal");
      const t = host?.shadowRoot?.textContent || "";
      return t.replace(/\s+/g, " ").slice(0, 200);
    });
    const uniq = [...new Set(logs)].filter((l) => !/DevTools|Fast Refresh|HMR|THREE.Clock/.test(l));
    if (uniq.length || /Issue/.test(issue)) console.log(`${w} ${r}:`, issue ? `[overlay: ${issue}]` : "", "\n  " + uniq.join("\n  "));
  }
  await p.close();
}
await b.close();
