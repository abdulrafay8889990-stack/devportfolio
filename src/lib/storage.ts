import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Where dashboard edits are persisted.
 *
 * - "filesystem" (default): writes data/*.json and public/ assets directly. Use it locally
 *   (`npm run dev` → /dashboard → commit & push) or on any Node host with a persistent disk.
 * - "github": set GITHUB_TOKEN + GITHUB_REPO (owner/name) [+ GITHUB_BRANCH]. Each save becomes a
 *   commit, which triggers a fresh deploy on Netlify/Vercel. Use this to edit the live site.
 */
export type StorageMode = "filesystem" | "github";

export function storageMode(): StorageMode {
  return process.env.GITHUB_TOKEN && process.env.GITHUB_REPO ? "github" : "filesystem";
}

const root = process.cwd();

function gh() {
  const repo = process.env.GITHUB_REPO!;
  const branch = process.env.GITHUB_BRANCH || "main";
  const headers = {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-dashboard",
  };
  return { repo, branch, headers };
}

async function ghGet(file: string): Promise<{ content: Buffer; sha: string } | null> {
  const { repo, branch, headers } = gh();
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/${encodeURI(file)}?ref=${branch}`, { headers, cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read failed for ${file}: ${res.status}`);
  const json = (await res.json()) as { content: string; sha: string };
  return { content: Buffer.from(json.content, "base64"), sha: json.sha };
}

/** Repo-relative path, e.g. "data/projects.json" or "public/projects/x/desktop.webp". */
export async function readFile(file: string): Promise<Buffer> {
  if (storageMode() === "github") {
    const got = await ghGet(file);
    if (!got) throw new Error(`Not found: ${file}`);
    return got.content;
  }
  return fs.readFile(path.join(root, file));
}

export async function writeFile(file: string, content: string | Buffer, message: string) {
  const buf = typeof content === "string" ? Buffer.from(content, "utf8") : content;
  if (storageMode() === "github") {
    const { repo, branch, headers } = gh();
    const existing = await ghGet(file);
    const res = await fetch(`https://api.github.com/repos/${repo}/contents/${encodeURI(file)}`, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ message, content: buf.toString("base64"), branch, ...(existing ? { sha: existing.sha } : {}) }),
    });
    if (!res.ok) throw new Error(`GitHub write failed for ${file}: ${res.status} ${await res.text()}`);
    return;
  }
  if (process.env.VERCEL || process.env.NETLIFY) {
    throw new Error("This host's filesystem is read-only. Set GITHUB_TOKEN and GITHUB_REPO so dashboard saves are committed to GitHub.");
  }
  const abs = path.join(root, file);
  // Never write outside the project.
  if (!abs.startsWith(root + path.sep)) throw new Error("Invalid path");
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, buf);
}
