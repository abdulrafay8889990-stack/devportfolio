// Builds deploy/abdulrafay-portfolio-vercel.zip: every tracked or new (non-ignored) file, minus secrets.
// usage: npm run package   (uses the system bsdtar — built into Windows 10+ and macOS)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT_DIR = "deploy";
const ZIP = path.join(OUT_DIR, "abdulrafay-portfolio-vercel.zip");
const LIST = path.join(OUT_DIR, ".files.txt");
const REQUIRED = ["package.json", "package-lock.json", "next.config.ts", "vercel.json", "data/projects.json", "public/googlee428f0a93a9017ed.html"];

const isSecret = (f) => /(^|\/)\.env/.test(f) && !f.endsWith(".env.example");
const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"])
  .toString()
  .split("\0")
  .filter((f) => f && existsSync(f) && statSync(f).isFile() && !f.startsWith(`${OUT_DIR}/`) && !isSecret(f));

const missing = REQUIRED.filter((f) => !files.includes(f));
if (missing.length) throw new Error(`Required files missing from the package: ${missing.join(", ")}`);

mkdirSync(OUT_DIR, { recursive: true });
rmSync(ZIP, { force: true });
writeFileSync(LIST, files.join("\n") + "\n");
const tar = process.platform === "win32" ? path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "tar";
execFileSync(tar, ["-a", "-cf", ZIP, "-T", LIST]);
rmSync(LIST);

// Verify what actually landed in the archive.
const entries = execFileSync(tar, ["-tf", ZIP]).toString().split(/\r?\n/).filter(Boolean);
const leaked = entries.filter(isSecret);
if (leaked.length) throw new Error(`Secret files ended up in the zip: ${leaked.join(", ")}`);
if (entries.length !== files.length) throw new Error(`Expected ${files.length} files in the zip, found ${entries.length}`);

const mb = (statSync(ZIP).size / 1024 / 1024).toFixed(1);
console.log(`✓ ${ZIP} — ${entries.length} files, ${mb} MB, no .env secrets`);
