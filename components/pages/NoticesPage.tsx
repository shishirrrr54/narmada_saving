"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Pin,
  Search,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import { extras } from "@/lib/translations";
import { cn, formatDate } from "@/lib/utils";
import type { SiteContent } from "@/lib/site-content";

type NoticeCategory = SiteContent["noticeCategories"][number];
const PAGE_SIZE = 6;

export function NoticesPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { notices, noticeCategories } = content;
  const x = extras[lang];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<NoticeCategory>("all");
  const [year, setYear] = useState("all");
  const [page, setPage] = useState(1);

  const years = useMemo(() => {
    const set = new Set(notices.map((notice) => notice.date.slice(0, 4)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [notices]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...notices]
      .filter((notice) => {
        const matchesCategory =
          category === "all" || notice.category === category;
        const matchesYear = year === "all" || notice.date.startsWith(year);
        const matchesQuery =
          !needle ||
          notice.title[lang].toLowerCase().includes(needle) ||
          notice.excerpt[lang].toLowerCase().includes(needle);
        return matchesCategory && matchesYear && matchesQuery;
      })
      .sort((a, b) => {
        const weight = (notice: (typeof notices)[number]) =>
          (notice.pinned ? 2 : 0) + (notice.important ? 1 : 0);
        const byWeight = weight(b) - weight(a);
        if (byWeight !== 0) return byWeight;
        return b.date.localeCompare(a.date);
      });
  }, [category, lang, notices, query, year]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function updateFilter(update: () => void) {
    update();
    setPage(1);
  }

  return (
    <>
      <PageHero
        eyebrow={t.nav.notice}
        title={t.pages.notices.title}
        subtitle={t.pages.notices.subtitle}
        crumbs={[
          { label: t.nav.news, href: "/news/notices" },
          { label: t.pages.notices.title },
        ]}
      />

      <section className="section">
        <div className="container-page">
          <div className="card p-4 sm:p-5" data-reveal>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) =>
                    updateFilter(() => setQuery(event.target.value))
                  }
                  placeholder={x.notices.searchPlaceholder}
                  aria-label={x.notices.searchPlaceholder}
                  className="field pl-10 pr-10"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => updateFilter(() => setQuery(""))}
                    aria-label={t.common.reset}
                    className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-alt hover:text-heading"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="notice-year" className="text-xs font-semibold text-muted">
                  {x.notices.allYears}
                </label>
                <select
                  id="notice-year"
                  value={year}
                  onChange={(event) =>
                    updateFilter(() => setYear(event.target.value))
                  }
                  className="field w-auto min-w-[8rem] text-sm"
                  disabled={years.length === 0}
                >
                  <option value="all">{x.notices.allYears}</option>
                  {years.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              className="mt-4 flex flex-wrap gap-2"
              role="group"
              aria-label={x.notices.category}
            >
              {noticeCategories.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateFilter(() => setCategory(key))}
                  aria-pressed={category === key}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    category === key
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-surface text-body hover:border-brand/40 hover:bg-brand-tint hover:text-brand-ink",
                  )}
                >
                  {t.pages.notices.categories[key]}
                </button>
              ))}
            </div>

            <p className="mt-3 text-xs text-muted" aria-live="polite">
              {x.notices.showing} {filtered.length} {x.notices.results}
            </p>
          </div>

          <div className="mt-8">
            {notices.length === 0 ? (
              <EmptyState
                tone="brand"
                icon={<Megaphone className="size-6" aria-hidden />}
                title={t.pages.notices.empty}
                text={t.pages.notices.emptyText}
                action={
                  <Link href="/contact" className="btn-solid">
                    {t.home.news.contactCta}
                  </Link>
                }
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<Search className="size-6" aria-hidden />}
                title={x.notices.empty}
                text={x.notices.emptyText}
                action={
                  <button
                    type="button"
                    onClick={() =>
                      updateFilter(() => {
                        setQuery("");
                        setCategory("all");
                        setYear("all");
                      })
                    }
                    className="btn-secondary"
                  >
                    {t.common.reset}
                  </button>
                }
              />
            ) : (
              <>
                <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-card">
                  {visible.map((notice) => {
                    const href = `/news/notices/${notice.slug}`;
                    return (
                      <li key={notice.id} className="p-5 sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 gap-4">
                            {notice.image ? (
                              <Link
                                href={href}
                                className="relative hidden size-24 shrink-0 overflow-hidden rounded-xl border border-line sm:block"
                                aria-label={notice.title[lang]}
                              >
                                <Image
                                  src={notice.image}
                                  alt={notice.title[lang]}
                                  fill
                                  sizes="96px"
                                  className="object-cover"
                                />
                              </Link>
                            ) : null}
                            <div className="min-w-0">
                              <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-brand-ink">
                                {t.pages.notices.categories[notice.category]}
                                {notice.pinned ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] text-gold-hover">
                                    <Pin className="size-3" aria-hidden />
                                    {x.notices.pinned}
                                  </span>
                                ) : null}
                                {notice.important && !notice.pinned ? (
                                  <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[10px] text-brand-ink">
                                    {x.notices.important}
                                  </span>
                                ) : null}
                              </p>
                              <h2 className="mt-2 text-lg font-semibold leading-snug">
                                <Link href={href} className="rounded hover:text-brand-ink">
                                  {notice.title[lang]}
                                </Link>
                              </h2>
                              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-body">
                                {notice.excerpt[lang]}
                              </p>
                              <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted">
                                <CalendarDays className="size-3.5" aria-hidden />
                                {formatDate(notice.date, lang)}
                              </p>
                            </div>
                          </div>
                          <Link href={href} className="btn-secondary shrink-0">
                            {x.notices.readMore}
                            <ArrowRight className="size-4" aria-hidden />
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {pageCount > 1 ? (
                  <nav
                    className="mt-6 flex items-center justify-between gap-3"
                    aria-label={x.notices.page}
                  >
                    <button
                      type="button"
                      onClick={() => setPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="btn-secondary"
                    >
                      <ChevronLeft className="size-4" aria-hidden />
                      {x.misc.previous}
                    </button>
                    <p className="text-xs font-medium text-muted">
                      {x.notices.page} {currentPage} {x.notices.of} {pageCount}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setPage(Math.min(pageCount, currentPage + 1))
                      }
                      disabled={currentPage === pageCount}
                      className="btn-secondary"
                    >
                      {x.misc.next}
                      <ChevronRight className="size-4" aria-hidden />
                    </button>
                  </nav>
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
