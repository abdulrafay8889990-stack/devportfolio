import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-guard";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { readSection, writeSection } from "@/lib/content";
import { sectionNames, type SectionName } from "@/lib/schema";
import { storageMode } from "@/lib/storage";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ section: string }> };

function resolve(section: string): SectionName | null {
  return (sectionNames as string[]).includes(section) ? (section as SectionName) : null;
}

export async function GET(_req: Request, { params }: Ctx) {
  const denied = await adminGuard();
  if (denied) return denied;
  const name = resolve((await params).section);
  if (!name) return NextResponse.json({ ok: false, error: "Unknown section" }, { status: 404 });
  return NextResponse.json({ ok: true, data: await readSection(name, { fresh: true }) });
}

export async function PUT(req: Request, { params }: Ctx) {
  const denied = await adminGuard();
  if (denied) return denied;
  const name = resolve((await params).section);
  if (!name) return NextResponse.json({ ok: false, error: "Unknown section" }, { status: 404 });
  try {
    const data = await writeSection(name, await req.json());
    if (storageMode() === "filesystem") revalidatePath("/", "layout");
    return NextResponse.json({
      ok: true,
      data,
      message: storageMode() === "github" ? "Committed to GitHub — the live site updates after the next deploy." : "Saved.",
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { ok: false, error: "Some fields are invalid.", issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })) },
        { status: 422 },
      );
    }
    console.error(`[admin] save ${name} failed`, err);
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "Save failed" }, { status: 500 });
  }
}
