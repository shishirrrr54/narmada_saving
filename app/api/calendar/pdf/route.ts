import { calendar } from "@/lib/content";
import { BS_MAX_YEAR, BS_MIN_YEAR } from "@/lib/bs";
import { buildCalendarPdf } from "@/lib/calendar-pdf";

export const runtime = "nodejs";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedYear = Number.parseInt(searchParams.get("year") ?? "", 10);
  const requestedMonth = Number.parseInt(searchParams.get("month") ?? "", 10);

  const year = Number.isFinite(requestedYear)
    ? clamp(requestedYear, BS_MIN_YEAR, BS_MAX_YEAR)
    : calendar.defaultYear;
  const month = Number.isFinite(requestedMonth)
    ? clamp(requestedMonth, 1, 12)
    : 1;

  const pdf = buildCalendarPdf(year, month, calendar.events);
  const filename = `narmada-calendar-${year}-${String(month).padStart(2, "0")}.pdf`;

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
