import type { Localized } from "./translations";
import ratesData from "@/data/rates.json";
import forexData from "@/data/forex.json";
import linksData from "@/data/links.json";
import downloadsData from "@/data/downloads.json";
import noticesData from "@/data/notices.json";
import calendarData from "@/data/calendar.json";
import chairmanData from "@/data/chairman.json";

/* -------------------------------------------------------------------------- */
/* Rates                                                                      */
/* -------------------------------------------------------------------------- */

export type RateRow = {
  product: Localized;
  rate: string;
  minimum: string;
  notes?: Localized;
};

export type RateTable = {
  title: Localized;
  description: Localized;
  columns: {
    product: Localized;
    rate: Localized;
    minimum: Localized;
    notes: Localized;
  };
  rows: RateRow[];
};

export type LoanType = {
  key: string;
  label: Localized;
  rate: number | null;
  defaultMonths: number;
};

export type RatesData = {
  effectiveFrom: Localized;
  effectiveFromISO: string;
  note: Localized;
  loanTypes: LoanType[];
  savingDeposit: RateTable;
  termDeposit: RateTable;
  loan: RateTable;
};

export const rates = ratesData as RatesData;

/* -------------------------------------------------------------------------- */
/* Foreign exchange                                                           */
/* -------------------------------------------------------------------------- */

export type ForexRate = {
  code: string;
  name: string;
  unit: number;
  buy: number;
  sell: number;
};

export type ForexSnapshot = {
  source: string;
  sourceUrl: string;
  lastUpdated: string;
  publishedOn: string;
  note: Localized;
  rates: ForexRate[];
};

export const forexFallback = forexData as ForexSnapshot;

/* -------------------------------------------------------------------------- */
/* Important links                                                            */
/* -------------------------------------------------------------------------- */

export type LinkCard = {
  name: string;
  nameNe?: string;
  description: Localized;
  url: string;
};

export type LinkGroup = {
  id: string;
  title: Localized;
  links: LinkCard[];
};

export const linkGroups = (linksData as { groups: LinkGroup[] }).groups;

/* -------------------------------------------------------------------------- */
/* Downloads                                                                  */
/* -------------------------------------------------------------------------- */

export type DownloadItem = {
  id: string;
  title: Localized;
  date: string;
  year: string;
  fileType: string;
  size: string;
  file: string;
  preview?: boolean;
};

export type DownloadCategory = {
  id: string;
  title: Localized;
  items: DownloadItem[];
};

export const downloadCategories = (
  downloadsData as { note: Localized; categories: DownloadCategory[] }
).categories;
export const downloadsNote = (downloadsData as { note: Localized }).note;

/* -------------------------------------------------------------------------- */
/* Notices                                                                    */
/* -------------------------------------------------------------------------- */

export type NoticeCategory =
  | "interestRate"
  | "general"
  | "meeting"
  | "financial"
  | "election"
  | "vacancy"
  | "agm";

export type NoticeAttachment = {
  name: Localized;
  file: string;
  fileType: "PDF" | "Image" | "Document";
  size?: string;
};

export type Notice = {
  id: string;
  slug: string;
  title: Localized;
  excerpt: Localized;
  date: string;
  category: NoticeCategory;
  pinned?: boolean;
  important?: boolean;
  image?: string;
  attachments?: NoticeAttachment[];
  body?: { en: string[]; ne: string[] };
  /** Optional link to the original news source, shown as "Read at source". */
  sourceUrl?: string;
  sourceName?: string;
};

export const notices = (noticesData as { items: Notice[] }).items;

/**
 * Latest important notice, with interest-rate change notices promoted to the
 * top of the home-page strip as required.
 */
export function getLatestImportantNotice(): Notice | null {
  if (notices.length === 0) return null;
  const sorted = [...notices].sort((a, b) => {
    const weight = (notice: Notice) =>
      (notice.pinned ? 2 : 0) + (notice.category === "interestRate" ? 1 : 0);
    const byWeight = weight(b) - weight(a);
    if (byWeight !== 0) return byWeight;
    return b.date.localeCompare(a.date);
  });
  return sorted[0] ?? null;
}

/* -------------------------------------------------------------------------- */
/* Annual calendar                                                            */
/* -------------------------------------------------------------------------- */

export type CalendarEventType = "agm" | "holiday" | "dueDate" | "event";

export type CalendarEvent = {
  date: string;
  type: CalendarEventType;
  title: Localized;
  description?: Localized;
};

export type CalendarData = {
  defaultYear: number;
  note: Localized;
  events: CalendarEvent[];
};

export const calendar = calendarData as CalendarData;

/* -------------------------------------------------------------------------- */
/* Chairperson                                                                */
/* -------------------------------------------------------------------------- */

export type ChairmanData = {
  name: Localized;
  role: Localized;
  organization: Localized;
  image: string;
  imageAlt: Localized;
  message_en: string;
  message_ne: string;
  quote_en: string;
  quote_ne: string;
  fallback: Localized;
  chairperson: {
    name: Localized;
    role: Localized;
    image: string;
    imageAlt: Localized;
    message_en: string;
    message_ne: string;
    quote_en: string;
    quote_ne: string;
  };
};

export const chairman = chairmanData as ChairmanData;

/** Returns the chairperson message in the requested language, or an empty string. */
export function chairmanMessage(lang: "en" | "ne"): string {
  return (lang === "en" ? chairman.message_en : chairman.message_ne).trim();
}

export function chairmanQuote(lang: "en" | "ne"): string {
  return (lang === "en" ? chairman.quote_en : chairman.quote_ne).trim();
}

