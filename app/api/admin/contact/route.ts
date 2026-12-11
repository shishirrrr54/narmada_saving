import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  verifyAdminToken,
} from "@/lib/admin-auth";
import {
  markContactMessageRead,
  readContactMessages,
} from "@/lib/contact-store";
import { isSupabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

async function isAdmin() {
  const store = await cookies();
  return verifyAdminToken(store.get(ADMIN_COOKIE)?.value);
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  }
  if (process.env.NODE_ENV === "production" && !isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: "storageNotConfigured" },
      { status: 503 },
    );
  }

  try {
    return NextResponse.json({ ok: true, messages: await readContactMessages() }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[admin/contact] read failed", error);
    return NextResponse.json({ ok: false, code: "readFailed" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  }
  if (process.env.NODE_ENV === "production" && !isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: "storageNotConfigured" },
      { status: 503 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "invalidRequest" }, { status: 400 });
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("id" in payload) ||
    typeof payload.id !== "string" ||
    payload.id.length > 64
  ) {
    return NextResponse.json({ ok: false, code: "invalidRequest" }, { status: 400 });
  }

  try {
    const readAt = await markContactMessageRead(payload.id);
    if (!readAt) {
      return NextResponse.json({ ok: false, code: "notFound" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, readAt });
  } catch (error) {
    console.error("[admin/contact] update failed", error);
    return NextResponse.json({ ok: false, code: "updateFailed" }, { status: 500 });
  }
}
