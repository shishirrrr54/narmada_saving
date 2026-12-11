import {
  bsMonthName,
  bsToAd,
  daysInBsMonth,
  weekdayIndex,
} from "./bs";
import type { CalendarEvent } from "./content";

function escapePdfText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    // The built-in Helvetica font is ASCII-only; replace anything else.
    .replace(/[^\x20-\x7E]/g, "?");
}

function buildPdf(objects: string[]) {
  const header = "%PDF-1.4\n";
  const parts: string[] = [header];
  let offset = Buffer.byteLength(header, "latin1");
  const offsets: number[] = [];

  objects.forEach((body, index) => {
    const object = `${index + 1} 0 obj\n${body}\nendobj\n`;
    offsets.push(offset);
    parts.push(object);
    offset += Buffer.byteLength(object, "latin1");
  });

  const xrefStart = offset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const objectOffset of offsets) {
    xref += `${String(objectOffset).padStart(10, "0")} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from([...parts, xref, trailer].join(""), "latin1");
}

export function buildCalendarPdf(
  year: number,
  month: number,
  events: CalendarEvent[],
): Buffer {
  const monthName = bsMonthName(month, "en");
  const monthPrefix = `${year}-${String(month).padStart(2, "0")}`;
  const monthEvents = events.filter((event) =>
    event.date.startsWith(monthPrefix),
  );
  const days = daysInBsMonth(year, month);
  const firstWeekday = weekdayIndex(year, month, 1);

  const content: string[] = [];
  const text = (x: number, y: number, size: number, value: string) => {
    content.push(
      `BT /F1 ${size} Tf ${x} ${y} Td (${escapePdfText(value)}) Tj ET`,
    );
  };

  text(40, 800, 16, "Narmada Saving & Credit Co-operative Ltd.");
  text(40, 776, 13, `Annual Calendar - ${monthName} ${year} BS`);
  text(40, 760, 9, "Each cell shows the BS day with the AD date below.");

  const x0 = 40;
  const cellWidth = 515 / 7;
  const gridTop = 738;
  const headerHeight = 18;
  const rowHeight = 58;
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  weekdays.forEach((weekday, index) => {
    const x = x0 + index * cellWidth;
    content.push(`${x} ${gridTop - headerHeight} ${cellWidth} ${headerHeight} re S`);
    text(x + 6, gridTop - 13, 9, weekday);
  });

  const rows = Math.ceil((firstWeekday + days) / 7);
  for (let day = 1; day <= days; day += 1) {
    const cellIndex = firstWeekday + day - 1;
    const row = Math.floor(cellIndex / 7);
    const column = cellIndex % 7;
    const x = x0 + column * cellWidth;
    const yTop = gridTop - headerHeight - row * rowHeight;
    content.push(
      `${x} ${yTop - rowHeight} ${cellWidth} ${rowHeight} re S`,
    );
    const iso = `${monthPrefix}-${String(day).padStart(2, "0")}`;
    const ad = bsToAd(year, month, day);
    const hasEvent = monthEvents.some((event) => event.date === iso);
    text(x + 5, yTop - 16, 11, `${day}${hasEvent ? " *" : ""}`);
    text(x + 5, yTop - 30, 8, ad.iso.slice(5));
  }

  const gridBottom = gridTop - headerHeight - rows * rowHeight;
  let y = gridBottom - 24;
  text(40, y, 11, "Events this month");
  y -= 16;
  if (monthEvents.length === 0) {
    text(40, y, 9, "No events scheduled this month.");
  } else {
    for (const event of monthEvents.slice(0, 24)) {
      text(40, y, 9, `${event.date}  ${event.title.en}  (${event.type})`);
      y -= 13;
    }
  }

  text(
    40,
    42,
    8,
    "Generated from /data/calendar.json. Events are published by the cooperative.",
  );

  const stream = content.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`,
  ];

  return buildPdf(objects);
}
