import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const r of ["/", "/contact", "/projects/threadwear"]) {
  await p.goto("http://localhost:3000" + r, { waitUntil: "networkidle" });
  await p.waitForTimeout(3000);
  const txt = await p.evaluate(async () => {
    const root = document.querySelector("nextjs-portal")?.shadowRoot;
    if (!root) return "no portal";
    const btn = [...root.querySelectorAll("button, [role=button]")].find((x) => /issue/i.test(x.textContent || ""));
    if (!btn) return "no issue badge";
    btn.click();
    await new Promise((r) => setTimeout(r, 1200));
    const clone = root.cloneNode(true);
    clone.querySelectorAll?.("style") ;
    const parts = [];
    root.querySelectorAll("h1,h2,h3,p,pre,code,[data-nextjs-dialog-content] *").forEach((n) => { if (n.children.length === 0 && n.textContent.trim()) parts.push(n.textContent.trim()); });
    return [...new Set(parts)].join(" | ").slice(0, 1500);
  });
  console.log(r, "=>", txt, "\n");
}
await b.close();
