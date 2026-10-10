// Pushes every non-empty variable from .env.production to the linked Vercel project
// (Production + Preview environments). Requires the Vercel CLI to be logged in and linked:
//   npm i -g vercel && vercel login && vercel link
// usage: npm run vercel:env [-- path/to/envfile]
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const file = process.argv[2] || ".env.production";
const vars = readFileSync(file, "utf8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#") && l.includes("="))
  .map((l) => {
    const i = l.indexOf("=");
    let v = l.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    return [l.slice(0, i).trim(), v];
  })
  .filter(([, v]) => v !== "");

if (!vars.length) {
  console.error(`No values found in ${file}.`);
  process.exit(1);
}

const run = (args, input) =>
  spawnSync("vercel", args, { input, encoding: "utf8", shell: process.platform === "win32", stdio: ["pipe", "pipe", "pipe"] });

let failed = 0;
for (const target of ["production", "preview"]) {
  for (const [key, value] of vars) {
    // Remove any previous value first so re-running the script updates it.
    run(["env", "rm", key, target, "--yes"]);
    const res = run(["env", "add", key, target], value);
    if (res.status === 0) console.log(`✓ ${key} → ${target}`);
    else {
      failed++;
      console.error(`✕ ${key} → ${target}: ${(res.stderr || res.stdout).trim().split("\n").pop()}`);
    }
  }
}
console.log(failed ? `\n${failed} variable(s) failed — is the CLI logged in and linked (vercel link)?` : "\nAll variables set. Deploy with: vercel --prod");
process.exit(failed ? 1 : 0);
