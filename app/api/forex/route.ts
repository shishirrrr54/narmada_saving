import { NextResponse } from "next/server";
import { getForexRates } from "@/lib/forex";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date");
  const lang = url.searchParams.get("lang") === "ne" ? "ne" : "en";
  const payload = await getForexRates(date, lang);

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=300",
    },
  });
}
