import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  verifyAdminToken,
} from "@/lib/admin-auth";
import { saveSiteContent, readSiteContent } from "@/lib/site-content-store";
import type { SiteContent } from "@/lib/site-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_CONTENT_BYTES = 2 * 1024 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function isAdmin() {
  const store = await cookies();
  return verifyAdminToken(store.get(ADMIN_COOKIE)?.value);
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  }

  try {
    return NextResponse.json({ ok: true, content: await readSiteContent() }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[admin/site-content] read failed", error);
    return NextResponse.json({ ok: false, code: "readFailed" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_CONTENT_BYTES) {
    return NextResponse.json({ ok: false, code: "tooLarge" }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "invalidContent" }, { status: 400 });
  }

  if (
    !isRecord(payload) ||
    !isRecord(payload.site) ||
    !Array.isArray(payload.schemes) ||
    !Array.isArray(payload.gallery) ||
    !isRecord(payload.rates)
  ) {
    return NextResponse.json({ ok: false, code: "invalidContent" }, { status: 400 });
  }

  const serialized = JSON.stringify(payload);
  if (Buffer.byteLength(serialized, "utf8") > MAX_CONTENT_BYTES) {
    return NextResponse.json({ ok: false, code: "tooLarge" }, { status: 413 });
  }

  try {
    const content = await saveSiteContent(payload as SiteContent);
    return NextResponse.json({ ok: true, content });
  } catch (error) {
    console.error("[admin/site-content] save failed", error);
    return NextResponse.json({ ok: false, code: "saveFailed" }, { status: 500 });
  }
}
