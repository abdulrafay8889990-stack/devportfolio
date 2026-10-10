// Optimises a local portrait into public/images/profile.{avif,webp,jpg} and prints its size.
// usage: node scripts/process-profile.mjs <image-file>   (then set photo.width/height in data/profile.json)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const input = process.argv[2];
if (!input) throw new Error("Pass the image path, e.g. node scripts/process-profile.mjs profilep.jpeg");
const OUT = fileURLToPath(new URL("../public/images/", import.meta.url));
await mkdir(OUT, { recursive: true });

const base = sharp(input).rotate().resize({ width: 1200, withoutEnlargement: true });
await base.clone().avif({ quality: 58 }).toFile(path.join(OUT, "profile.avif"));
await base.clone().webp({ quality: 82 }).toFile(path.join(OUT, "profile.webp"));
const info = await base.clone().jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, "profile.jpg"));
console.log(`profile images written (${info.width}×${info.height})`);
