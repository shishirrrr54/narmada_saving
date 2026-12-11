import { siteConfig } from "@/site.config";
import {
  accountCommittee,
  annualCalendar,
  board,
  bulletins,
  careers,
  counters,
  csrPrograms,
  events,
  faqs,
  forexCurrencies,
  gallery,
  galleryCategories,
  heroSlides,
  importantLinks,
  management,
  news,
  newsCategories,
  noticeCategories,
  otherCommittees,
  quickToolLinks,
  reports,
  schemes,
  serviceCenters,
  serviceCenterHeads,
  values,
} from "@/lib/data";
import {
  calendar,
  chairman,
  downloadCategories,
  downloadsNote,
  forexFallback,
  linkGroups,
  notices,
  rates,
} from "@/lib/content";

const defaultSiteContent = {
  site: siteConfig,
  heroSlides,
  news,
  events,
  board,
  accountCommittee,
  otherCommittees,
  management,
  serviceCenterHeads,
  counters,
  schemes,
  values,
  serviceCenters,
  gallery,
  careers,
  csrPrograms,
  faqs,
  reports,
  bulletins,
  forexCurrencies,
  importantLinks,
  annualCalendar,
  quickToolLinks,
  galleryCategories,
  noticeCategories,
  newsCategories,
  rates,
  forexFallback,
  linkGroups,
  downloadCategories,
  downloadsNote,
  notices,
  calendar,
  chairman,
};

type DeepMutable<T> = T extends readonly (infer U)[]
  ? DeepMutable<U>[]
  : T extends object
    ? { -readonly [K in keyof T]: DeepMutable<T[K]> }
    : T;

export type SiteContent = DeepMutable<typeof defaultSiteContent>;

export const DEFAULT_SITE_CONTENT = JSON.parse(
  JSON.stringify(defaultSiteContent),
) as SiteContent;
