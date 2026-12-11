import NepaliDate from "nepali-date-converter";
import type { Lang, Localized } from "./translations";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function tr(value: Localized, lang: Lang) {
  return value[lang];
}

const BS_MONTHS_NE = [
  "बैशाख",
  "जेठ",
  "असार",
  "श्रावण",
  "भदौ",
  "असोज",
  "कार्तिक",
  "मंसिर",
  "पुष",
  "माघ",
  "फाल्गुन",
  "चैत",
];

const BS_MONTHS_EN = [
  "Baisakh",
  "Jestha",
  "Ashad",
  "Shrawan",
  "Bhadra",
  "Ashwin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
];

const AD_MONTHS_NE = [
  "जनवरी",
  "फेब्रुअरी",
  "मार्च",
  "अप्रिल",
  "मे",
  "जुन",
  "जुलाई",
  "अगस्ट",
  "सेप्टेम्बर",
  "अक्टोबर",
  "नोभेम्बर",
  "डिसेम्बर",
];

export function toNepaliDigits(value: string | number) {
  const map = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
  return String(value).replace(/[0-9]/g, (d) => map[Number(d)]);
}

export function parseISO(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function formatDate(date: string, lang: Lang = "en") {
  const d = parseISO(date);
  if (lang === "ne") {
    try {
      const bs = new NepaliDate(d);
      return `${toNepaliDigits(bs.getDate())} ${BS_MONTHS_NE[bs.getMonth()]} ${toNepaliDigits(bs.getYear())}`;
    } catch {
      return `${toNepaliDigits(d.getDate())} ${AD_MONTHS_NE[d.getMonth()]} ${toNepaliDigits(d.getFullYear())}`;
    }
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateLong(date: string, lang: Lang = "en") {
  const d = parseISO(date);
  if (lang === "ne") {
    try {
      const bs = new NepaliDate(d);
      return `${toNepaliDigits(bs.getDate())} ${BS_MONTHS_NE[bs.getMonth()]} ${toNepaliDigits(bs.getYear())}`;
    } catch {
      return formatDate(date, lang);
    }
  }
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatNumber(
  value: number,
  lang: Lang = "en",
  options: { decimals?: number; compact?: boolean } = {},
) {
  const { decimals = 0, compact = false } = options;
  let output: string;
  if (compact && Math.abs(value) >= 10000000) {
    output = `${(value / 10000000).toFixed(decimals)} Cr`;
  } else if (compact && Math.abs(value) >= 100000) {
    output = `${(value / 100000).toFixed(decimals)} L`;
  } else {
    output = new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  }
  return lang === "ne" ? toNepaliDigits(output) : output;
}

export function formatNPR(
  value: number,
  lang: Lang = "en",
  options: { decimals?: number; compact?: boolean } = {},
) {
  const symbol = lang === "ne" ? "रु." : "NPR";
  return `${symbol} ${formatNumber(value, lang, options)}`;
}

export function formatPercent(value: number, lang: Lang = "en") {
  return `${formatNumber(value, lang, { decimals: 2 })}%`;
}

export function adToBs(isoDate: string) {
  const d = parseISO(isoDate);
  const bs = new NepaliDate(d);
  return {
    year: bs.getYear(),
    month: bs.getMonth() + 1,
    day: bs.getDate(),
    monthNameEn: BS_MONTHS_EN[bs.getMonth()],
    monthNameNe: BS_MONTHS_NE[bs.getMonth()],
  };
}

export function bsToAd(year: number, month: number, day: number) {
  const bs = new NepaliDate(year, month - 1, day);
  if (bs.getYear() !== year || bs.getMonth() !== month - 1 || bs.getDate() !== day) {
    throw new Error("Invalid BS date");
  }
  const js = bs.toJsDate();
  return formatLocalISO(js);
}

export function formatLocalISO(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatBsLong(year: number, month: number, day: number, lang: Lang) {
  const name = lang === "ne" ? BS_MONTHS_NE[month - 1] : BS_MONTHS_EN[month - 1];
  return lang === "ne"
    ? `${toNepaliDigits(day)} ${name} ${toNepaliDigits(year)}`
    : `${day} ${name} ${year}`;
}

export function formatAdLong(isoDate: string, lang: Lang) {
  const d = parseISO(isoDate);
  if (lang === "ne") {
    return `${toNepaliDigits(d.getDate())} ${AD_MONTHS_NE[d.getMonth()]} ${toNepaliDigits(d.getFullYear())}`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function todayBS() {
  const bs = new NepaliDate();
  return {
    year: bs.getYear(),
    month: bs.getMonth() + 1,
    day: bs.getDate(),
    monthNameEn: BS_MONTHS_EN[bs.getMonth()],
    monthNameNe: BS_MONTHS_NE[bs.getMonth()],
  };
}

export const BS_MONTH_OPTIONS = BS_MONTHS_EN.map((name, index) => ({
  value: index + 1,
  en: name,
  ne: BS_MONTHS_NE[index],
}));

export function daysInBsMonth(year: number, month: number) {
  const start = new NepaliDate(year, month - 1, 1);
  const next = month === 12 ? new NepaliDate(year + 1, 0, 1) : new NepaliDate(year, month, 1);
  return Math.round((next.toJsDate().getTime() - start.toJsDate().getTime()) / 86400000);
}

export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email.trim());
}
