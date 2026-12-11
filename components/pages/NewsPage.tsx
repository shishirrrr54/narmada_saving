"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Newspaper, Search, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import { cn, formatDate } from "@/lib/utils";
import type { SiteContent } from "@/lib/site-content";

type NewsCategory = SiteContent["newsCategories"][number];

export function NewsPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { news, newsCategories } = content;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<NewsCategory>("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return news.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const matchesQuery =
        !needle ||
        item.title[lang].toLowerCase().includes(needle) ||
        item.excerpt[lang].toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [category, lang, news, query]);

  return (
    <>
      <PageHero
        eyebrow={t.nav.activities}
        title={t.pages.news.title}
        subtitle={t.pages.news.subtitle}
        crumbs={[
          { label: t.nav.news, href: "/news/notices" },
          { label: t.pages.news.title },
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
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.pages.news.searchPlaceholder}
                  aria-label={t.pages.news.searchPlaceholder}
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
              <div className="flex flex-wrap gap-2" role="group" aria-label={t.common.filterBy}>
                {newsCategories.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    aria-pressed={category === key}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      category === key
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-surface text-body hover:border-brand/40 hover:bg-brand-tint hover:text-brand-ink",
                    )}
                  >
                    {t.pages.news.categories[key]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8">
            {news.length === 0 ? (
              <EmptyState
                tone="brand"
                icon={<Newspaper className="size-6" aria-hidden />}
                title={t.pages.news.empty}
                text={t.pages.news.emptyText}
                action={
                  <Link href="/news/notices" className="btn-solid">
                    {t.nav.notice}
                  </Link>
                }
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<Search className="size-6" aria-hidden />}
                title={t.common.noResults}
                text={t.common.tryAgain}
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setCategory("all");
                    }}
                    className="btn-secondary"
                  >
                    {t.common.reset}
                  </button>
                }
              />
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((item) => (
                  <li key={item.id} className="card card-lift overflow-hidden">
                    <div className="relative aspect-[16/10] bg-alt">
                      <Image
                        src={item.image}
                        alt={item.imageAlt[lang]}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-ink">
                        {t.pages.news.categories[item.category]}
                      </p>
                      <h2 className="mt-2 text-base font-semibold leading-snug">
                        {item.title[lang]}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-body">
                        {item.excerpt[lang]}
                      </p>
                      <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted">
                        <CalendarDays className="size-3.5" aria-hidden />
                        {formatDate(item.date, lang)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
