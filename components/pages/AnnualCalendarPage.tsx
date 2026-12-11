"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Download,
  Info,
  Printer,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";
import type { CalendarEventType } from "@/lib/content";
import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  bsMonthName,
  bsToAd,
  bsYears,
  daysInBsMonth,
  todayBs,
  weekdayIndex,
} from "@/lib/bs";
import { extras } from "@/lib/translations";
import { cn, toNepaliDigits } from "@/lib/utils";

const TYPE_STYLES: Record<CalendarEventType, string> = {
  agm: "bg-brand-tint text-brand-ink",
  holiday: "bg-gold/20 text-gold-hover",
  dueDate: "bg-danger/10 text-danger",
  event: "bg-grow-tint text-grow-ink",
};

const TYPE_DOT: Record<CalendarEventType, string> = {
  agm: "bg-brand",
  holiday: "bg-gold",
  dueDate: "bg-danger",
  event: "bg-grow",
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function AnnualCalendarPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { calendar } = content;
  const x = extras[lang].calendar;
  const [year, setYear] = useState(calendar.defaultYear);
  const [month, setMonth] = useState(1);

  useEffect(() => {
    const now = todayBs();
    const clampedYear = Math.min(BS_MAX_YEAR, Math.max(BS_MIN_YEAR, now.year));
    setYear(clampedYear);
    setMonth(clampedYear === now.year ? now.month : 1);
  }, []);

  const today = useMemo(() => todayBs(), []);

  const monthPrefix = `${year}-${pad(month)}`;
  const monthEvents = useMemo(
    () => calendar.events.filter((event) => event.date.startsWith(monthPrefix)),
    [calendar.events, monthPrefix],
  );

  const cells = useMemo(() => {
    const total = daysInBsMonth(year, month);
    const offset = weekdayIndex(year, month, 1);
    const output: { day: number; adIso: string; events: typeof monthEvents }[] =
      [];
    for (let day = 1; day <= total; day += 1) {
      const iso = `${monthPrefix}-${pad(day)}`;
      output.push({
        day,
        adIso: bsToAd(year, month, day).iso,
        events: monthEvents.filter((event) => event.date === iso),
      });
    }
    return { offset, output };
  }, [year, month, monthPrefix, monthEvents]);

  const isCurrentMonth = today.year === year && today.month === month;

  function go(delta: number) {
    let nextMonth = month + delta;
    let nextYear = year;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    if (nextYear < BS_MIN_YEAR || nextYear > BS_MAX_YEAR) return;
    setYear(nextYear);
    setMonth(nextMonth);
  }

  function goToday() {
    const now = todayBs();
    const clamped = Math.min(BS_MAX_YEAR, Math.max(BS_MIN_YEAR, now.year));
    setYear(clamped);
    setMonth(clamped === now.year ? now.month : 1);
  }

  const pdfHref = `/api/calendar/pdf?year=${year}&month=${month}`;

  return (
    <>
      <PageHero
        eyebrow={t.home.tools.items.calendar}
        title={x.title}
        subtitle={x.subtitle}
        crumbs={[{ label: x.title }]}
      />

      <section className="section">
        <div className="container-page">
          <div className="flex flex-col gap-4 rounded-card border border-gold/30 bg-gold/10 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 size-5 shrink-0 text-gold-hover" aria-hidden />
              <p className="text-sm leading-6 text-body">{x.note}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 print:hidden">
              <a href={pdfHref} download className="btn-secondary">
                <Download className="size-4" aria-hidden />
                {x.downloadPdf}
              </a>
              <button type="button" onClick={() => window.print()} className="btn-secondary">
                <Printer className="size-4" aria-hidden />
                {x.print}
              </button>
            </div>
          </div>

          <div className="mt-8 rounded-card border border-line bg-card p-4 shadow-card sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="flex size-10 items-center justify-center rounded-xl border border-line text-heading transition hover:bg-alt disabled:opacity-40"
                  aria-label={x.previous}
                  disabled={year === BS_MIN_YEAR && month === 1}
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="flex size-10 items-center justify-center rounded-xl border border-line text-heading transition hover:bg-alt disabled:opacity-40"
                  aria-label={x.next}
                  disabled={year === BS_MAX_YEAR && month === 12}
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
                <h2 className="ml-1 text-xl font-semibold sm:text-2xl">
                  {bsMonthName(month, lang)}{" "}
                  <span className="text-muted">
                    {lang === "ne" ? toNepaliDigits(year) : year} {x.bs}
                  </span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 print:hidden">
                <label className="sr-only" htmlFor="calendar-month">
                  {x.month}
                </label>
                <select
                  id="calendar-month"
                  className="field w-auto py-2"
                  value={month}
                  onChange={(event) => setMonth(Number(event.target.value))}
                >
                  {Array.from({ length: 12 }, (_, index) => index + 1).map(
                    (value) => (
                      <option key={value} value={value}>
                        {bsMonthName(value, lang)}
                      </option>
                    ),
                  )}
                </select>
                <label className="sr-only" htmlFor="calendar-year">
                  {x.year}
                </label>
                <select
                  id="calendar-year"
                  className="field w-auto py-2"
                  value={year}
                  onChange={(event) => {
                    const next = Number(event.target.value);
                    setYear(next);
                    if (next === BS_MAX_YEAR && month > 12) setMonth(12);
                  }}
                >
                  {bsYears().map((value) => (
                    <option key={value} value={value}>
                      {lang === "ne" ? toNepaliDigits(value) : value}
                    </option>
                  ))}
                </select>
                <button type="button" onClick={goToday} className="btn-secondary py-2">
                  <CalendarDays className="size-4" aria-hidden />
                  {x.today}
                </button>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-line">
              <div className="grid grid-cols-7 bg-alt text-center">
                {x.weekdayShort.map((weekday) => (
                  <div
                    key={weekday}
                    className="px-1 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted"
                  >
                    {weekday}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7">
                {Array.from({ length: cells.offset }).map((_, index) => (
                  <div
                    key={`blank-${index}`}
                    className="min-h-[70px] border-b border-r border-line bg-alt/40"
                    aria-hidden
                  />
                ))}
                {cells.output.map((cell) => {
                  const isToday =
                    isCurrentMonth && today.day === cell.day;
                  return (
                    <div
                      key={cell.day}
                      className={cn(
                        "relative min-h-[70px] border-b border-r border-line p-1.5 sm:p-2",
                        isToday && "bg-brand-tint/70 ring-1 ring-inset ring-brand/40",
                      )}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span
                          className={cn(
                            "flex size-6 items-center justify-center rounded-full text-sm font-semibold",
                            isToday
                              ? "bg-brand text-white"
                              : "text-heading",
                          )}
                        >
                          {lang === "ne" ? toNepaliDigits(cell.day) : cell.day}
                        </span>
                        <span className="text-[10px] leading-5 text-muted">
                          {cell.adIso.slice(5).replace("-", "/")}
                        </span>
                      </div>
                      {cell.events.length > 0 ? (
                        <ul className="mt-1 space-y-1">
                          {cell.events.slice(0, 2).map((event) => (
                            <li
                              key={`${event.date}-${event.type}-${event.title.en}`}
                              className="flex items-center gap-1 text-[10px] leading-4 text-body"
                              title={event.title[lang]}
                            >
                              <span
                                className={cn(
                                  "size-1.5 shrink-0 rounded-full",
                                  TYPE_DOT[event.type],
                                )}
                                aria-hidden
                              />
                              <span className="truncate">{event.title[lang]}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  );
                })}
                {Array.from({
                  length:
                    (7 -
                      ((cells.offset + cells.output.length) % 7)) %
                    7,
                }).map((_, index) => (
                  <div
                    key={`trail-${index}`}
                    className="min-h-[70px] border-b border-r border-line bg-alt/40"
                    aria-hidden
                  />
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
                  {x.events}
                </h3>
                {monthEvents.length === 0 ? (
                  <p className="mt-2 text-sm leading-6 text-body">{x.noEvents}</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {monthEvents.map((event) => (
                      <li
                        key={`${event.date}-${event.type}-${event.title.en}`}
                        className="flex items-start gap-3 rounded-xl border border-line bg-alt/50 px-3 py-2.5"
                      >
                        <span
                          className={cn(
                            "mt-0.5 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                            TYPE_STYLES[event.type],
                          )}
                        >
                          {x.types[event.type]}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-heading">
                            {event.title[lang]}
                          </p>
                          <p className="text-xs text-muted">
                            {event.date} {x.bs}
                            {event.description ? ` · ${event.description[lang]}` : ""}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="lg:col-span-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
                  {x.legend}
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-body">
                  {(
                    Object.keys(x.types) as CalendarEventType[]
                  ).map((type) => (
                    <li key={type} className="flex items-center gap-2">
                      <span
                        className={cn("size-2.5 rounded-full", TYPE_DOT[type])}
                        aria-hidden
                      />
                      {x.types[type]}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
            <Link href="/news/notices" className="btn-solid">
              {t.nav.notice}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/important-links" className="btn-secondary">
              {t.home.tools.items.links}
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <CalendarRange className="size-3.5" aria-hidden />
              {x.note}
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
