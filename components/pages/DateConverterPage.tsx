"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  CalendarDays,
  Info,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PageHero } from "@/components/ui/PageHero";
import { extras } from "@/lib/translations";
import {
  AD_MONTHS,
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  BS_MONTHS,
  WEEKDAY_NAMES,
  adToBs,
  bsToAd,
  bsYears,
  daysInBsMonth,
  formatAdDate,
  formatBsDate,
  toNepaliDigits,
  todayAd,
  todayBs,
  weekdayIndex,
  weekdayIndexAd,
} from "@/lib/bs";
import { cn } from "@/lib/utils";

type Mode = "bsToAd" | "adToBs";
type BsState = { year: number; month: number; day: number };
type AdState = { year: number; month: number; day: number };

function daysInAdMonth(year: number, month: number) {
  return new Date(year, month, 0, 12).getDate();
}

export function DateConverterPage() {
  const { t, lang } = useLanguage();
  const x = extras[lang];

  const [mode, setMode] = useState<Mode>("bsToAd");
  const [bs, setBs] = useState<BsState>(() => todayBs());
  const [ad, setAd] = useState<AdState>(() => todayAd());
  const [nepaliDigits, setNepaliDigits] = useState(lang === "ne");

  const bsYearOptions = useMemo(() => bsYears(), []);
  const adYearOptions = useMemo(() => {
    const start = bsToAd(BS_MIN_YEAR, 1, 1).year;
    const end = bsToAd(BS_MAX_YEAR, 12, 30).year;
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, []);

  const bsDayCount = daysInBsMonth(bs.year, bs.month);
  const adDayCount = daysInAdMonth(ad.year, ad.month);

  const conversion = useMemo(() => {
    try {
      if (mode === "bsToAd") {
        const result = bsToAd(bs.year, bs.month, bs.day);
        return {
          bs,
          ad: { year: result.year, month: result.month, day: result.day },
          weekday: weekdayIndex(bs.year, bs.month, bs.day),
          error: null as string | null,
        };
      }
      const result = adToBs(ad.year, ad.month, ad.day);
      return {
        bs: result,
        ad,
        weekday: weekdayIndexAd(ad.year, ad.month, ad.day),
        error: null as string | null,
      };
    } catch {
      return {
        bs,
        ad,
        weekday: null,
        error:
          mode === "bsToAd" && bs.day > bsDayCount
            ? x.date.invalidDay
            : x.date.outOfRange,
      };
    }
  }, [mode, bs, ad, bsDayCount, x.date.invalidDay, x.date.outOfRange]);

  function setBsField(patch: Partial<BsState>) {
    setBs((current) => {
      const next = { ...current, ...patch };
      const max = daysInBsMonth(next.year, next.month);
      return { ...next, day: Math.max(1, Math.min(next.day, max)) };
    });
  }

  function setAdField(patch: Partial<AdState>) {
    setAd((current) => {
      const next = { ...current, ...patch };
      const max = daysInAdMonth(next.year, next.month);
      return { ...next, day: Math.max(1, Math.min(next.day, max)) };
    });
  }

  function goToday() {
    setBs(todayBs());
    setAd(todayAd());
  }

  function reset() {
    setMode("bsToAd");
    setBs(todayBs());
    setAd(todayAd());
    setNepaliDigits(lang === "ne");
  }

  function digits(text: string) {
    return nepaliDigits ? toNepaliDigits(text) : text;
  }

  function monthLabel(entry: { en: string; ne: string }) {
    return lang === "ne" || entry.ne === entry.en
      ? entry.en
      : `${entry.en} (${entry.ne})`;
  }

  return (
    <>
      <PageHero
        eyebrow={t.home.tools.items.date}
        title={x.date.title}
        subtitle={x.date.subtitle}
        crumbs={[
          { label: t.nav.home, href: "/" },
          { label: x.date.title },
        ]}
      />

      <section className="section">
        <div className="container-page mx-auto max-w-5xl">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex rounded-full border border-line bg-alt p-1">
                {(
                  [
                    { key: "bsToAd", label: x.date.modeBsToAd },
                    { key: "adToBs", label: x.date.modeAdToBs },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setMode(option.key)}
                    aria-pressed={mode === option.key}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm",
                      mode === option.key
                        ? "bg-brand text-white shadow-sm"
                        : "text-body hover:text-heading",
                    )}
                  >
                    <ArrowLeftRight className="size-3.5" aria-hidden />
                    {option.label}
                  </button>
                ))}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-body">
                <input
                  type="checkbox"
                  checked={nepaliDigits}
                  onChange={(event) => setNepaliDigits(event.target.checked)}
                  className="size-4 accent-brand"
                />
                <Sparkles className="size-4 text-gold-hover" aria-hidden />
                {x.date.nepaliDigits}
              </label>
            </div>

            <div className="mt-7 grid gap-5 md:grid-cols-2">
              {/* BS side */}
              <fieldset
                className={cn(
                  "rounded-2xl border p-4 sm:p-5",
                  mode === "bsToAd" ? "border-brand/40 bg-brand-tint/40" : "border-line bg-alt/40",
                )}
              >
                <legend className="px-1 text-sm font-semibold text-heading">
                  {x.date.bsResult}
                </legend>
                <div className="mt-2 grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="bs-year" className="field-label text-xs">
                      {x.date.bsYear}
                    </label>
                    <select
                      id="bs-year"
                      className="field px-2 text-xs"
                      value={bs.year}
                      onChange={(event) => setBsField({ year: Number(event.target.value) })}
                    >
                      {bsYearOptions.map((year) => (
                        <option key={year} value={year}>
                          {digits(String(year))}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bs-month" className="field-label text-xs">
                      {x.date.bsMonth}
                    </label>
                    <select
                      id="bs-month"
                      className="field px-2 text-xs"
                      value={bs.month}
                      onChange={(event) => setBsField({ month: Number(event.target.value) })}
                    >
                      {BS_MONTHS.map((entry, index) => (
                        <option key={entry.en} value={index + 1}>
                          {monthLabel(entry)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bs-day" className="field-label text-xs">
                      {x.date.bsDay}
                    </label>
                    <select
                      id="bs-day"
                      className="field px-2 text-xs"
                      value={bs.day}
                      onChange={(event) => setBsField({ day: Number(event.target.value) })}
                    >
                      {Array.from({ length: bsDayCount }, (_, index) => index + 1).map(
                        (day) => (
                          <option key={day} value={day}>
                            {digits(String(day))}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>
              </fieldset>

              {/* AD side */}
              <fieldset
                className={cn(
                  "rounded-2xl border p-4 sm:p-5",
                  mode === "adToBs" ? "border-brand/40 bg-brand-tint/40" : "border-line bg-alt/40",
                )}
              >
                <legend className="px-1 text-sm font-semibold text-heading">
                  {x.date.adResult}
                </legend>
                <div className="mt-2 grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="ad-year" className="field-label text-xs">
                      {x.date.adYear}
                    </label>
                    <select
                      id="ad-year"
                      className="field px-2 text-xs"
                      value={ad.year}
                      onChange={(event) => setAdField({ year: Number(event.target.value) })}
                    >
                      {adYearOptions.map((year) => (
                        <option key={year} value={year}>
                          {digits(String(year))}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ad-month" className="field-label text-xs">
                      {x.date.adMonth}
                    </label>
                    <select
                      id="ad-month"
                      className="field px-2 text-xs"
                      value={ad.month}
                      onChange={(event) => setAdField({ month: Number(event.target.value) })}
                    >
                      {AD_MONTHS.map((entry, index) => (
                        <option key={entry.en} value={index + 1}>
                          {monthLabel(entry)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ad-day" className="field-label text-xs">
                      {x.date.adDay}
                    </label>
                    <select
                      id="ad-day"
                      className="field px-2 text-xs"
                      value={ad.day}
                      onChange={(event) => setAdField({ day: Number(event.target.value) })}
                    >
                      {Array.from({ length: adDayCount }, (_, index) => index + 1).map(
                        (day) => (
                          <option key={day} value={day}>
                            {digits(String(day))}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>
              </fieldset>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={goToday} className="btn-solid">
                <CalendarDays className="size-4" aria-hidden />
                {x.date.today}
              </button>
              <button type="button" onClick={reset} className="btn-secondary">
                <RotateCcw className="size-4" aria-hidden />
                {x.date.reset}
              </button>
              <p className="text-xs text-muted">{x.date.rangeNote}</p>
            </div>

            <div className="mt-7 rounded-2xl border border-line bg-alt/60 p-5 sm:p-6" aria-live="polite">
              {conversion.error ? (
                <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm leading-6 text-danger">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {conversion.error}
                </p>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {x.date.bsResult}
                    </p>
                    <p className="mt-2 text-xl font-semibold text-brand-ink">
                      {digits(formatBsDate(conversion.bs.year, conversion.bs.month, conversion.bs.day, lang))}
                    </p>
                    <p className="mt-1 text-sm text-body">
                      {WEEKDAY_NAMES[weekdayIndex(conversion.bs.year, conversion.bs.month, conversion.bs.day)][lang]}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {x.date.adResult}
                    </p>
                    <p className="mt-2 text-xl font-semibold text-grow-ink">
                      {digits(formatAdDate(conversion.ad.year, conversion.ad.month, conversion.ad.day, lang))}
                    </p>
                    <p className="mt-1 text-sm text-body">
                      {WEEKDAY_NAMES[weekdayIndexAd(conversion.ad.year, conversion.ad.month, conversion.ad.day)][lang]}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <p className="mt-5 flex items-start gap-2 text-xs leading-6 text-muted">
              <Info className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
              {t.tools.date.note}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
