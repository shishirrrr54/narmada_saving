import { NextResponse } from "next/server";
import { readSiteContent } from "@/lib/site-content-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await readSiteContent(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[site-content] public read failed", error);
    return NextResponse.json(
      { ok: false, code: "contentUnavailable" },
      { status: 503 },
    );
  }
}
