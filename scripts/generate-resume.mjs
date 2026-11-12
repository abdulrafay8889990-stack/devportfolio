// Builds public/resume/Abdul-Rafay-Resume.pdf from data/*.json so the download matches the site.
// usage: npm run assets:resume   (re-run after editing the profile, skills, experience, education or awards)
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const read = async (name) => JSON.parse(await readFile(new URL(`data/${name}.json`, root), "utf8"));
const [profile, skills, experience, education] = await Promise.all(["profile", "skills", "experience", "education"].map(read));
const awards = (await read("awards").catch(() => ({ awards: [] }))).awards.filter((a) => !a.hidden);

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://abdulrafay.runs-on.dev").replace(/\/$/, "");
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const bare = (url) => url.replace(/^https?:\/\/(www\.|pk\.)?/, "").replace(/\/$/, "");

const linkedin = profile.socials.find((s) => s.platform === "linkedin" && s.url);
const github = profile.socials.find((s) => s.platform === "github" && s.url);
const contact = [
  profile.location,
  profile.showPhone && profile.phone,
  profile.email && `<a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>`,
].filter(Boolean);
const links = [
  linkedin && `<a href="${esc(linkedin.url)}">${esc(bare(linkedin.url))}</a>`,
  github && `<a href="${esc(github.url)}">${esc(bare(github.url))}</a>`,
  `<a href="${esc(SITE_URL)}">${esc(bare(SITE_URL))}</a>`,
].filter(Boolean);

const section = (title, body) => `<section><h2>${esc(title)}</h2>${body}</section>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(profile.name)} — Resume</title><style>
  @page { size: Letter; margin: 0.3in 0.5in; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font: 9pt/1.24 "Cambria", "Georgia", "Times New Roman", serif; color: #111; }
  a { color: inherit; text-decoration: none; }
  header { text-align: center; }
  h1 { font-size: 19pt; letter-spacing: 0.08em; text-transform: uppercase; font-weight: 700; }
  .role { font-size: 11pt; margin-top: 2pt; }
  .meta { font-size: 9pt; margin-top: 3pt; color: #333; }
  .meta span + span::before { content: " | "; color: #888; }
  section { margin-top: 6pt; }
  h2 { font-size: 10.5pt; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 0.8pt solid #111; padding-bottom: 1pt; margin-bottom: 3pt; }
  .row { display: flex; justify-content: space-between; gap: 12pt; }
  .row b { font-weight: 700; }
  .sub { font-style: italic; color: #333; }
  ul { margin: 2pt 0 0 13pt; }
  li { margin-top: 0.5pt; }
  .entry + .entry { margin-top: 4pt; }
  .skills div, .strengths div { margin-top: 1pt; }
  .skills b, .strengths b { font-weight: 700; }
</style></head><body>
<header>
  <h1>${esc(profile.name)}</h1>
  <p class="role">${esc(profile.role)}</p>
  <p class="meta">${contact.map((c) => `<span>${c}</span>`).join("")}</p>
  <p class="meta">${links.map((l) => `<span>${l}</span>`).join("")}</p>
</header>
${section("Professional Summary", `<p>${esc(profile.summary)}</p>`)}
${section(
  "Technical Skills",
  `<div class="skills">${skills.groups
    .filter((g) => g.skills.length)
    .map((g) => `<div><b>${esc(g.title)}:</b> ${esc(g.skills.map((s) => s.name).join(", "))}</div>`)
    .join("")}</div>`,
)}
${section(
  "Professional Experience",
  experience.roles
    .map(
      (r) => `<div class="entry">
  <div class="row"><b>${esc(r.role)}</b><span>${esc(r.start)} – ${esc(r.end)}</span></div>
  <div class="row sub"><span>${esc(r.company)}</span><span>${esc(r.location)}</span></div>
  <ul>${r.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
</div>`,
    )
    .join(""),
)}
${section(
  "Engineering Strengths",
  `<div class="strengths">${experience.technical.map((t) => `<div><b>${esc(t.title)}:</b> ${esc(t.body)}</div>`).join("")}</div>`,
)}
${section(
  "Education",
  education.items
    .map(
      (e) => `<div class="entry">
  <div class="row"><b>${esc(e.school)}</b><span>${esc(e.start)} – ${esc(e.end)}</span></div>
  <div class="sub">${esc(e.credential)}</div>
</div>`,
    )
    .join(""),
)}
${awards.length
  ? section(
      "Achievements",
      awards
        .map(
          (a) => `<div class="entry">
  <div class="row"><span><b>${esc(a.title)}${a.position ? ` — ${esc(a.position)}` : ""}</b>${a.organizer ? ` <span class="sub">· ${esc(a.organizer)}</span>` : ""}</span><span>${esc(a.year)}</span></div>
  ${a.description ? `<div>${esc(a.description)}</div>` : ""}
</div>`,
        )
        .join(""),
    )
  : ""}
</body></html>`;

const out = fileURLToPath(new URL(`public${profile.resumePdf || "/resume/Abdul-Rafay-Resume.pdf"}`, root));
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "load" });
await page.pdf({ path: out, format: "Letter", printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`resume written → ${out}`);
