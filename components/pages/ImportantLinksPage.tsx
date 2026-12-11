"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Link2,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import type { LinkCard } from "@/lib/content";
import { extras } from "@/lib/translations";

export function ImportantLinksPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { linkGroups } = content;
  const x = extras[lang];
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = (link: LinkCard) => {
      if (!needle) return true;
      return (
        link.name.toLowerCase().includes(needle) ||
        (link.nameNe ?? "").includes(query.trim()) ||
        link.description[lang].toLowerCase().includes(needle) ||
        link.url.toLowerCase().includes(needle)
      );
    };

    return linkGroups
      .map((group) => ({
        ...group,
        links: group.links.filter(matches),
      }))
      .filter((group) => group.links.length > 0);
  }, [lang, linkGroups, query]);

  const total = groups.reduce((sum, group) => sum + group.links.length, 0);

  return (
    <>
      <PageHero
        eyebrow={t.home.tools.items.links}
        title={t.pages.links.title}
        subtitle={t.pages.links.subtitle}
        crumbs={[{ label: t.pages.links.title }]}
      />

      <section className="section">
        <div className="container-page">
          <div className="flex flex-col gap-4 rounded-card border border-brand/20 bg-brand-tint/40 p-5 sm:flex-row sm:items-start">
            <Link2 className="mt-0.5 size-5 shrink-0 text-brand-ink" aria-hidden />
            <p className="text-sm leading-6 text-body">{t.pages.links.intro}</p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={x.links.searchPlaceholder}
                aria-label={x.links.searchPlaceholder}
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
            <p className="text-xs text-muted" aria-live="polite">
              {x.notices.showing} {total} {x.notices.results}
            </p>
          </div>

          {total === 0 ? (
            <div className="mt-8">
              <EmptyState
                icon={<Search className="size-6" aria-hidden />}
                title={x.links.empty}
                text={x.links.emptyText}
                action={
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="btn-secondary"
                  >
                    {t.common.reset}
                  </button>
                }
              />
            </div>
          ) : (
            <div className="mt-10 space-y-10">
              {groups.map((group) => (
                <section
                  key={group.id}
                  aria-labelledby={`links-${group.id}`}
                  data-reveal
                >
                  <div className="flex items-center gap-2 border-b border-line pb-3">
                    <ShieldCheck className="size-4 text-brand-ink" aria-hidden />
                    <h2 id={`links-${group.id}`} className="text-lg font-semibold">
                      {group.title[lang]}
                    </h2>
                    <span className="ml-auto rounded-full bg-alt px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                      {group.links.length}
                    </span>
                  </div>

                  <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {group.links.map((link) => {
                      const name = lang === "ne" && link.nameNe ? link.nameNe : link.name;
                      return (
                        <li key={`${group.id}-${link.url}`}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="card group flex h-full flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift"
                          >
                            <span className="flex items-start justify-between gap-3">
                              <span className="block text-sm font-semibold leading-snug text-heading">
                                {name}
                              </span>
                              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink transition group-hover:bg-brand group-hover:text-white">
                                <ExternalLink className="size-4" aria-hidden />
                              </span>
                            </span>
                            <span className="block text-xs leading-5 text-body">
                              {link.description[lang]}
                            </span>
                            <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-brand-ink">
                              {x.links.open}
                              <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden />
                              <span className="sr-only">({x.links.externalNote})</span>
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}

          <p className="mt-8 text-xs leading-6 text-muted">{t.pages.links.note}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-solid">
              {t.pages.about.ctaButton}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/downloads" className="btn-secondary">
              {t.home.tools.items.downloads}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
