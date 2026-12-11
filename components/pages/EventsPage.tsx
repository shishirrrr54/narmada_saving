"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import { formatDate } from "@/lib/utils";

export function EventsPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { events } = content;

  return (
    <>
      <PageHero
        eyebrow={t.nav.events}
        title={t.pages.events.title}
        subtitle={t.pages.events.subtitle}
        crumbs={[
          { label: t.nav.news, href: "/news/notices" },
          { label: t.pages.events.title },
        ]}
      />

      <section className="section">
        <div className="container-page">
          {events.length === 0 ? (
            <EmptyState
              tone="brand"
              icon={<CalendarDays className="size-6" aria-hidden />}
              title={t.pages.events.empty}
              text={t.pages.events.emptyText}
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/contact" className="btn-solid">
                    {t.home.news.contactCta}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <Link href="/news/notices" className="btn-secondary">
                    {t.nav.notice}
                  </Link>
                </div>
              }
            />
          ) : (
            <ul className="grid gap-5 md:grid-cols-2">
              {events.map((event) => (
                <li key={event.id} className="card p-6">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-ink">
                    <CalendarDays className="size-3.5" aria-hidden />
                    {formatDate(event.date, lang)}
                  </p>
                  <h2 className="mt-3 text-lg font-semibold">{event.title[lang]}</h2>
                  <p className="mt-2 text-sm leading-6 text-body">{event.description[lang]}</p>
                  <div className="mt-4 space-y-1.5 text-xs text-muted">
                    <p className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" aria-hidden />
                      {event.time[lang]}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5" aria-hidden />
                      {event.venue[lang]}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
