/**
 * Bikram Sambat helpers.
 *
 * The `nepali-date-converter` library works on the local date components (not
 * UTC), so every helper here constructs dates at local noon and reads the
 * local components back. That keeps conversions stable across time zones and
 * avoids daylight-saving off-by-one bugs.
 *
 * Verified supported range of the library: BS 2000/01/01 – 2090/12/30.
 */
import NepaliDate from "nepali-date-converter";
import type { Lang } from "./translations";

export const BS_MIN = { year: 2000, month: 1, day: 1 } as const;
export const BS_MAX = { year: 2090, month: 12, day: 30 } as const;
export const BS_MIN_YEAR = BS_MIN.year;
export const BS_MAX_YEAR = BS_MAX.year;

export const BS_MONTHS: { en: string; ne: string }[] = [
  { en: "Baisakh", ne: "बैशाख" },
  { en: "Jestha", ne: "जेठ" },
  { en: "Ashad", ne: "असार" },
  { en: "Shrawan", ne: "श्रावण" },
  { en: "Bhadra", ne: "भदौ" },
  { en: "Ashwin", ne: "असोज" },
  { en: "Kartik", ne: "कार्तिक" },
  { en: "Mangsir", ne: "मंसिर" },
  { en: "Poush", ne: "पुष" },
  { en: "Magh", ne: "माघ" },
  { en: "Falgun", ne: "फाल्गुन" },
  { en: "Chaitra", ne: "चैत" },
];

export const AD_MONTHS: { en: string; ne: string }[] = [
  { en: "January", ne: "जनवरी" },
  { en: "February", ne: "फेब्रुअरी" },
  { en: "March", ne: "मार्च" },
  { en: "April", ne: "अप्रिल" },
  { en: "May", ne: "मे" },
  { en: "June", ne: "जुन" },
  { en: "July", ne: "जुलाई" },
  { en: "August", ne: "अगस्ट" },
  { en: "September", ne: "सेप्टेम्बर" },
  { en: "October", ne: "अक्टोबर" },
  { en: "November", ne: "नोभेम्बर" },
  { en: "December", ne: "डिसेम्बर" },
];

export type AdDate = { year: number; month: number; day: number };

const NEPALI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export function toNepaliDigits(value: string | number) {
  return String(value).replace(/[0-9]/g, (digit) => NEPALI_DIGITS[Number(digit)]);
}

function localDate(year: number, month: number, day: number) {
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function formatLocalISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseIso(iso: string): AdDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = localDate(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function isWithinBsRange(year: number, month: number, day: number) {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return false;
  }
  if (month < 1 || month > 12) return false;
  if (
    year < BS_MIN.year ||
    year > BS_MAX.year ||
    (year === BS_MIN.year && month < BS_MIN.month) ||
    (year === BS_MAX.year && month > BS_MAX.month)
  ) {
    return false;
  }
  return day >= 1 && day <= daysInBsMonth(year, month);
}

export function isWithinAdRange(year: number, month: number, day: number) {
  const date = localDate(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false;
  }
  try {
    const bs = new NepaliDate(date);
    return isWithinBsRange(bs.getYear(), bs.getMonth() + 1, bs.getDate());
  } catch {
    return false;
  }
}

export function daysInBsMonth(year: number, month: number) {
  // The library has no year 2091, so the final supported month is an explicit
  // edge case. 2090/12/30 is the documented upper bound.
  if (year === BS_MAX.year && month === BS_MAX.month) return BS_MAX.day;
  const start = new NepaliDate(year, month - 1, 1).toJsDate();
  const next = (
    month === 12
      ? new NepaliDate(year + 1, 0, 1)
      : new NepaliDate(year, month, 1)
  ).toJsDate();
  const startDate = localDate(
    start.getFullYear(),
    start.getMonth() + 1,
    start.getDate(),
  );
  const nextDate = localDate(
    next.getFullYear(),
    next.getMonth() + 1,
    next.getDate(),
  );
  return Math.round((nextDate.getTime() - startDate.getTime()) / 86_400_000);
}

/** BS → AD. Throws a clear error when the BS date is invalid or out of range. */
export function bsToAd(
  year: number,
  month: number,
  day: number,
): AdDate & { iso: string } {
  if (!isWithinBsRange(year, month, day)) {
    throw new Error(
      "BS date is outside the supported range 2000/01/01 – 2090/12/30 or invalid for that month.",
    );
  }
  const bs = new NepaliDate(year, month - 1, day);
  if (
    bs.getYear() !== year ||
    bs.getMonth() !== month - 1 ||
    bs.getDate() !== day
  ) {
    throw new Error("Invalid BS date.");
  }
  const js = bs.toJsDate();
  const result = {
    year: js.getFullYear(),
    month: js.getMonth() + 1,
    day: js.getDate(),
  };
  return { ...result, iso: formatLocalISO(localDate(result.year, result.month, result.day)) };
}

/** AD → BS. Throws a clear error when the AD date is outside the BS range. */
export function adToBs(
  year: number,
  month: number,
  day: number,
): { year: number; month: number; day: number } {
  const date = localDate(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error("Invalid AD date.");
  }
  try {
    const bs = new NepaliDate(date);
    const result = {
      year: bs.getYear(),
      month: bs.getMonth() + 1,
      day: bs.getDate(),
    };
    if (!isWithinBsRange(result.year, result.month, result.day)) {
      throw new Error("out of range");
    }
    return result;
  } catch {
    throw new Error(
      "AD date is outside the supported range (BS 2000/01/01 – 2090/12/30).",
    );
  }
}

export function todayBs() {
  const now = new Date();
  const bs = new NepaliDate(now);
  return {
    year: bs.getYear(),
    month: bs.getMonth() + 1,
    day: bs.getDate(),
  };
}

export function todayAd(): AdDate {
  return {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    day: new Date().getDate(),
  };
}

/** Weekday index where 0 = Sunday. Uses the AD equivalent (noon, local). */
export function weekdayIndex(year: number, month: number, day: number) {
  const ad = bsToAd(year, month, day);
  return localDate(ad.year, ad.month, ad.day).getDay();
}

export function weekdayIndexAd(year: number, month: number, day: number) {
  return localDate(year, month, day).getDay();
}

export function bsMonthName(month: number, lang: Lang) {
  const entry = BS_MONTHS[month - 1];
  if (!entry) return "";
  return entry[lang];
}

export function bsMonthRange() {
  return BS_MONTHS.map((entry, index) => ({
    value: index + 1,
    en: entry.en,
    ne: entry.ne,
  }));
}

export function bsYears() {
  return Array.from(
    { length: BS_MAX_YEAR - BS_MIN_YEAR + 1 },
    (_, index) => BS_MIN_YEAR + index,
  );
}

export function formatBsDate(
  year: number,
  month: number,
  day: number,
  lang: Lang,
  options: { digits?: boolean } = {},
) {
  const name = bsMonthName(month, lang);
  if (options.digits) {
    return `${toNepaliDigits(day)} ${name} ${toNepaliDigits(year)}`;
  }
  return lang === "ne" ? `${toNepaliDigits(day)} ${name} ${toNepaliDigits(year)}` : `${day} ${name} ${year}`;
}

export function formatAdDate(
  year: number,
  month: number,
  day: number,
  lang: Lang,
  options: { digits?: boolean; weekday?: boolean } = {},
) {
  const entry = AD_MONTHS[month - 1];
  const name = entry ? entry[lang] : "";
  const base =
    lang === "ne"
      ? `${toNepaliDigits(day)} ${name} ${toNepaliDigits(year)}`
      : `${day} ${name} ${year}`;
  if (!options.weekday) return base;
  const weekday = WEEKDAY_NAMES[weekdayIndexAd(year, month, day)][lang];
  return `${weekday}, ${base}`;
}

export const WEEKDAY_NAMES: { en: string; ne: string }[] = [
  { en: "Sunday", ne: "आइतबार" },
  { en: "Monday", ne: "सोमबार" },
  { en: "Tuesday", ne: "मंगलबार" },
  { en: "Wednesday", ne: "बुधबार" },
  { en: "Thursday", ne: "बिहीबार" },
  { en: "Friday", ne: "शुक्रबार" },
  { en: "Saturday", ne: "शनिबार" },
];
