import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/admin-auth";
import { getVendorFile } from "@/lib/vendor-store";

export const runtime = "nodejs";

type RouteParams = { params: Promise<{ reference: string; name: string }> };

function contentType(name: string) {
  const ext = path.extname(name).toLowerCase();
  if (ext === ".pdf") return "application/pdf";
  return "image/jpeg";
}

export async function GET(_request: Request, { params }: RouteParams) {
  const store = await cookies();
  if (!verifyAdminToken(store.get(ADMIN_COOKIE)?.value)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { reference, name } = await params;
  const file = await getVendorFile(reference, name);
  if (!file) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (file.kind === "redirect") {
    return NextResponse.redirect(file.url);
  }

  const data = await fs.readFile(file.path);
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": contentType(name),
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
