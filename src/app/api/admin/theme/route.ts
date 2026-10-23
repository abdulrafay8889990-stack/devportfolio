import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { revalidatePath } from "next/cache";
import { adminGuard } from "@/lib/admin-guard";
import { readThemeFresh, writeTheme } from "@/lib/theme";
import { storageMode } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  return NextResponse.json({ ok: true, data: await readThemeFresh() });
}

export async function PUT(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  try {
    const data = await writeTheme(await req.json());
    if (storageMode() === "filesystem") revalidatePath("/", "layout");
    return NextResponse.json({
      ok: true,
      data,
      message: storageMode() === "github" ? "Committed to GitHub — the live site updates after the next deploy." : "Theme saved.",
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { ok: false, error: "Some colours are invalid.", issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })) },
        { status: 422 },
      );
    }
    console.error("[admin] save theme failed", err);
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "Save failed" }, { status: 500 });
  }
}
