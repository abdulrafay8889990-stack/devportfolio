// Generates project-specific fallback artwork for entries that do not yet have a live screenshot.
import sharp from "sharp";
import { mkdir, readFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const OUT = path.join(ROOT, "public", "projects");
const data = JSON.parse(await readFile(path.join(ROOT, "data", "projects.json"), "utf8"));
const only = new Set(process.argv.slice(2));

const escapeXml = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const wrap = (value, max = 22) => {
  const words = value.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
};

for (const project of data.projects) {
  if (only.size && !only.has(project.slug)) continue;
  const target = path.join(OUT, project.slug, "desktop.webp");
  try {
    await access(target);
    continue;
  } catch {}

  const dir = path.dirname(target);
  await mkdir(dir, { recursive: true });
  const hue = [...project.slug].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 28;
  const lines = wrap(project.name);
  const title = lines
    .map((line, index) => `<text x="112" y="${380 + index * 86}" font-size="72" font-weight="700" fill="#10002B">${escapeXml(line)}</text>`)
    .join("");
  const svg = `
    <svg width="1440" height="900" viewBox="0 0 1440 900" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFFFFF"/>
          <stop offset="0.62" stop-color="hsl(${270 + hue} 100% 97%)"/>
          <stop offset="1" stop-color="#F7F1FF"/>
        </linearGradient>
        <linearGradient id="brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#8B3FD9"/>
          <stop offset="0.72" stop-color="#A855F7"/>
          <stop offset="1" stop-color="#FBA918"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" rx="32" fill="url(#bg)"/>
      <g opacity="0.32" stroke="#A855F7" stroke-width="1">
        ${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 80} 0V900"/>`).join("")}
        ${Array.from({ length: 13 }, (_, i) => `<path d="M0 ${i * 80}H1440"/>`).join("")}
      </g>
      <rect x="112" y="116" width="76" height="76" rx="22" fill="url(#brand)"/>
      <text x="150" y="167" text-anchor="middle" font-family="Arial, sans-serif" font-size="27" font-weight="700" fill="white">AR</text>
      <text x="216" y="145" font-family="Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="4" fill="#8B3FD9">SELECTED PROJECT</text>
      <text x="216" y="180" font-family="Arial, sans-serif" font-size="20" fill="#62596D">${escapeXml(project.category)}</text>
      <g font-family="Arial, sans-serif">${title}</g>
      <text x="112" y="${420 + lines.length * 86}" font-family="Arial, sans-serif" font-size="28" fill="#62596D">${escapeXml(project.type)}</text>
      <circle cx="1160" cy="450" r="214" fill="none" stroke="url(#brand)" stroke-width="28"/>
      <path d="M1080 360L990 450L1080 540M1240 360L1330 450L1240 540M1205 320L1115 580" fill="none" stroke="#10002B" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="1320" cy="584" r="16" fill="#FBA918"/>
    </svg>`;
  const source = sharp(Buffer.from(svg));
  await source.clone().webp({ quality: 82 }).toFile(path.join(dir, "desktop.webp"));
  await source.clone().avif({ quality: 58 }).toFile(path.join(dir, "desktop.avif"));
  console.log(`created ${project.slug}`);
}
