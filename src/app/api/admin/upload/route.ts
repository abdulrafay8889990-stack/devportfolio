import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-guard";
import sharp from "sharp";
import { writeFile } from "@/lib/storage";

export const runtime = "nodejs";

// Serverless platforms cap request bodies (Vercel: 4.5 MB), so keep uploads under that.
const MAX_BYTES = 4 * 1024 * 1024;
// Phones get "<name>-800.{webp,avif}" through the srcset in ProjectPicture.
const SMALL_WIDTH = 800;

async function writeSmallVariant(img: ReturnType<typeof sharp>, width: number, path: string, label: string) {
  if (width <= SMALL_WIDTH) return;
  const small = img.clone().resize({ width: SMALL_WIDTH });
  await writeFile(`${path}-${SMALL_WIDTH}.webp`, await small.clone().webp({ quality: 80 }).toBuffer(), `${label} (800w webp)`);
  await writeFile(`${path}-${SMALL_WIDTH}.avif`, await small.clone().avif({ quality: 55 }).toBuffer(), `${label} (800w avif)`);
}

/**
 * Image / file uploads from the dashboard.
 *  kind=desktop|mobile (+ slug) → public/projects/<slug>/<kind>.{webp,avif}
 *  kind=gallery (+ slug)        → public/projects/<slug>/gallery-<id>.{webp,avif}
 *  kind=profile               → public/images/profile.{avif,webp,jpg}
 *  kind=resume                → public/resume/<original-name>.pdf
 */
export async function POST(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const form = await req.formData();
  const file = form.get("file");
  const kind = String(form.get("kind") || "");
  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "No file" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ ok: false, error: "File is larger than 4 MB — compress it and try again" }, { status: 413 });
  const buf = Buffer.from(await file.arrayBuffer());

  try {
    if (kind === "resume") {
      if (!buf.subarray(0, 5).toString().startsWith("%PDF")) return NextResponse.json({ ok: false, error: "Please upload a PDF" }, { status: 415 });
      const base = String(form.get("name") || file.name.replace(/\.pdf$/i, ""));
      const name = (base.replace(/[^a-z0-9-]+/gi, "-").replace(/^-|-$/g, "") || "Resume") + "-Resume.pdf";
      await writeFile(`public/resume/${name}`, buf, "content: upload resume via dashboard");
      return NextResponse.json({ ok: true, src: `/resume/${name}`, size: buf.length });
    }

    const img = sharp(buf, { failOn: "error" }).rotate();
    const meta = await img.metadata().catch(() => null);
    if (!meta) return NextResponse.json({ ok: false, error: "Unsupported image format — use JPG, PNG, WebP or AVIF" }, { status: 415 });
    if (!meta.width || !meta.height) return NextResponse.json({ ok: false, error: "Not an image" }, { status: 415 });

    if (kind === "profile") {
      const base = img.resize({ width: 1200, withoutEnlargement: true });
      const jpg = await base.clone().jpeg({ quality: 84, mozjpeg: true }).toBuffer({ resolveWithObject: true });
      await writeFile("public/images/profile.avif", await base.clone().avif({ quality: 58 }).toBuffer(), "content: profile photo (avif)");
      await writeFile("public/images/profile.webp", await base.clone().webp({ quality: 82 }).toBuffer(), "content: profile photo (webp)");
      await writeFile("public/images/profile.jpg", jpg.data, "content: profile photo (jpg)");
      return NextResponse.json({ ok: true, src: "/images/profile", width: jpg.info.width, height: jpg.info.height });
    }

    // Hero portrait and About portrait: single WebP each, alpha preserved (hero is usually a cutout).
    if (kind === "hero" || kind === "about") {
      const name = kind === "hero" ? "profile-editorial" : "about-editorial";
      const base = img.resize({ width: 1200, withoutEnlargement: true });
      const out = await base.webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
      await writeFile(`public/images/${name}.webp`, out.data, `content: ${kind} image (webp)`);
      return NextResponse.json({ ok: true, src: `/images/${name}`, width: out.info.width, height: out.info.height });
    }

    if (kind === "desktop" || kind === "mobile") {
      const slug = String(form.get("slug") || "");
      if (!/^[a-z0-9-]+$/.test(slug)) return NextResponse.json({ ok: false, error: "Set a valid project slug first" }, { status: 400 });
      const base = img.resize({ width: kind === "desktop" ? 1600 : 780, withoutEnlargement: true });
      const webp = await base.clone().webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      await writeFile(`public/projects/${slug}/${kind}.webp`, webp.data, `content: ${slug} ${kind} screenshot (webp)`);
      await writeFile(`public/projects/${slug}/${kind}.avif`, await base.clone().avif({ quality: 55 }).toBuffer(), `content: ${slug} ${kind} screenshot (avif)`);
      await writeSmallVariant(base, webp.info.width, `public/projects/${slug}/${kind}`, `content: ${slug} ${kind} screenshot`);
      return NextResponse.json({ ok: true, src: `/projects/${slug}/${kind}`, width: webp.info.width, height: webp.info.height });
    }

    if (kind === "award") {
      const name = `award-${Date.now().toString(36)}`;
      const base = img.resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true });
      const webp = await base.clone().webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      await writeFile(`public/awards/${name}.webp`, webp.data, "content: award image (webp)");
      await writeFile(`public/awards/${name}.avif`, await base.clone().avif({ quality: 55 }).toBuffer(), "content: award image (avif)");
      return NextResponse.json({ ok: true, src: `/awards/${name}`, width: webp.info.width, height: webp.info.height });
    }

    if (kind === "gallery") {
      const slug = String(form.get("slug") || "");
      if (!/^[a-z0-9-]+$/.test(slug)) return NextResponse.json({ ok: false, error: "Set a valid project slug first" }, { status: 400 });
      const name = `gallery-${Date.now().toString(36)}`;
      const base = img.resize({ width: 1600, height: 2400, fit: "inside", withoutEnlargement: true });
      const webp = await base.clone().webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      await writeFile(`public/projects/${slug}/${name}.webp`, webp.data, `content: ${slug} gallery image (webp)`);
      await writeFile(`public/projects/${slug}/${name}.avif`, await base.clone().avif({ quality: 55 }).toBuffer(), `content: ${slug} gallery image (avif)`);
      await writeSmallVariant(base, webp.info.width, `public/projects/${slug}/${name}`, `content: ${slug} gallery image`);
      return NextResponse.json({ ok: true, src: `/projects/${slug}/${name}`, width: webp.info.width, height: webp.info.height });
    }

    return NextResponse.json({ ok: false, error: "Unknown upload kind" }, { status: 400 });
  } catch (err) {
    console.error("[admin] upload failed", err);
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "Upload failed" }, { status: 500 });
  }
}
