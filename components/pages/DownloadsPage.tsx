"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  Eye,
  FileText,
  FolderOpen,
  Search,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import type { DownloadItem } from "@/lib/content";
import { extras } from "@/lib/translations";
import { cn } from "@/lib/utils";

export function DownloadsPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { downloadCategories, downloadsNote } = content;
  const x = extras[lang];
  const [activeTab, setActiveTab] = useState(downloadCategories[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");

  const years = useMemo(() => {
    const set = new Set(downloadCategories.flatMap((category) => category.items).map((item) => item.year));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [downloadCategories]);

  const activeCategory =
    downloadCategories.find((category) => category.id === activeTab) ??
    downloadCategories[0];

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (activeCategory?.items ?? []).filter((item) => {
      const matchesYear = year === "all" || item.year === year;
      const matchesQuery =
        !needle ||
        item.title[lang].toLowerCase().includes(needle) ||
        item.fileType.toLowerCase().includes(needle) ||
        item.id.toLowerCase().includes(needle);
      return matchesYear && matchesQuery;
    });
  }, [activeCategory, lang, query, year]);

  const totalInTab = activeCategory?.items.length ?? 0;

  return (
    <>
      <PageHero
        eyebrow={t.home.tools.items.downloads}
        title={t.pages.downloads.title}
        subtitle={t.pages.downloads.subtitle}
        crumbs={[{ label: t.pages.downloads.title }]}
      />

      <section className="section">
        <div className="container-page">
          <div className="rounded-card border border-gold/30 bg-gold/10 p-4 text-sm leading-6 text-body">
            {downloadsNote[lang]}
          </div>

          {/* Tabs */}
          <div
            className="mt-6 flex flex-wrap gap-2 border-b border-line pb-3"
            role="tablist"
            aria-label={t.pages.downloads.title}
          >
            {downloadCategories.map((category) => {
              const selected = category.id === activeTab;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  id={`tab-${category.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${category.id}`}
                  onClick={() => {
                    setActiveTab(category.id);
                    setYear("all");
                  }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm",
                    selected
                      ? "border-brand bg-brand text-white shadow-sm"
                      : "border-line bg-surface text-body hover:border-brand/40 hover:bg-brand-tint hover:text-brand-ink",
                  )}
                >
                  <FolderOpen className="size-3.5" aria-hidden />
                  {category.title[lang]}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px]",
                      selected ? "bg-white/20" : "bg-alt",
                    )}
                  >
                    {category.items.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filters */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={x.downloads.searchPlaceholder}
                aria-label={x.downloads.searchPlaceholder}
                className="field pl-10 pr-10"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t.common.reset}
                  className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-alt hover:text-heading"
                >
                  <X className="size-4" aria-hidden />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="download-year" className="text-xs font-semibold text-muted">
                {x.downloads.year}
              </label>
              <select
                id="download-year"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className="field w-auto min-w-[9rem] text-sm"
                disabled={years.length === 0}
              >
                <option value="all">{x.downloads.allYears}</option>
                {years.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* List */}
          <div
            className="mt-6"
            role="tabpanel"
            id={`panel-${activeCategory?.id ?? "none"}`}
            aria-labelledby={`tab-${activeCategory?.id ?? "none"}`}
          >
            {totalInTab === 0 || items.length === 0 ? (
              <EmptyState
                icon={<FileText className="size-6" aria-hidden />}
                title={x.downloads.empty}
                text={x.downloads.emptyText}
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    {query || year !== "all" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setYear("all");
                        }}
                        className="btn-secondary"
                      >
                        {t.common.reset}
                      </button>
                    ) : null}
                    <Link href="/contact" className="btn-solid">
                      {x.downloads.contactOffice}
                    </Link>
                  </div>
                }
              />
            ) : (
              <ul className="overflow-hidden rounded-card border border-line bg-card">
                {items.map((item) => {
                  const isPdf = item.fileType.toLowerCase() === "pdf";
                  return (
                    <li
                      key={item.id}
                      className="flex flex-col gap-4 border-b border-line p-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
                          <FileText className="size-5" aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <h2 className="text-base font-semibold leading-snug text-heading">
                            {item.title[lang]}
                          </h2>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                            <span>{item.date}</span>
                            <span aria-hidden>·</span>
                            <span>{item.fileType}</span>
                            <span aria-hidden>·</span>
                            <span>{item.size}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        {isPdf && item.preview !== false ? (
                          <a
                            href={item.file}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary"
                          >
                            <Eye className="size-4" aria-hidden />
                            {x.downloads.preview}
                          </a>
                        ) : null}
                        <a
                          href={item.file}
                          download
                          className="btn-solid"
                        >
                          <Download className="size-4" aria-hidden />
                          {x.downloads.download}
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <p className="mt-6 text-xs leading-6 text-muted">{x.downloads.note}</p>
        </div>
      </section>
    </>
  );
}
