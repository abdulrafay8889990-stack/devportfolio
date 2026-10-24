import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";
import { hostname, SITE_URL, visibleProjects } from "@/lib/content-utils";

export const alt = "Project by Abdul Rafay";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  const { projects } = await getContent();
  return visibleProjects(projects).map((p) => ({ slug: p.slug }));
}

/** The project's desktop screenshot as a PNG data URL (OG rendering can't read WebP/AVIF). */
async function screenshot(src: string) {
  try {
    const sharp = (await import("sharp")).default;
    const webp = await readFile(path.join(process.cwd(), "public", `${src}.webp`));
    const png = await sharp(webp).resize(640, 400, { fit: "cover", position: "top" }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function ProjectOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { projects, profile } = await getContent();
  const project = projects.find((p) => p.slug === slug);
  const name = project?.name ?? profile.name;
  const shot = project ? await screenshot(project.images.desktop.src) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 48,
          padding: "0 64px",
          background: "radial-gradient(circle at 78% 40%, #333338 0%, #161619 42%, #0a0a0b 78%)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 5, color: "#a1a1aa" }}>{`${profile.name.toUpperCase()} · ${project?.category.toUpperCase() ?? "PORTFOLIO"}`}</div>
          <div style={{ display: "flex", fontSize: name.length > 18 ? 64 : 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02, marginTop: 24 }}>{name}</div>
          {project ? <div style={{ display: "flex", fontSize: 30, color: "rgba(255,255,255,0.72)", marginTop: 18, lineHeight: 1.25 }}>{project.type}</div> : null}
          {project?.stack.length ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 32 }}>
              {project.stack.slice(0, 4).map((t) => (
                <div key={t} style={{ display: "flex", fontSize: 20, padding: "8px 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.22)", color: "rgba(255,255,255,0.85)" }}>
                  {t}
                </div>
              ))}
            </div>
          ) : null}
          <div style={{ display: "flex", fontSize: 22, color: "#a1a1aa", marginTop: 40 }}>{hostname(SITE_URL)}</div>
        </div>
        {shot ? (
          <div style={{ display: "flex", width: 520, height: 325, borderRadius: 22, overflow: "hidden", border: "2px solid rgba(255,255,255,0.16)", boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> */}
            <img src={shot} width={520} height={325} alt="" style={{ objectFit: "cover" }} />
          </div>
        ) : null}
      </div>
    ),
    size,
  );
}
