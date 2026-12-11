"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Download,
  ExternalLink,
  FileText,
  Link2,
  Printer,
  Share2,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PageHero } from "@/components/ui/PageHero";
import type { Notice } from "@/lib/content";
import { extras } from "@/lib/translations";
import { formatDate } from "@/lib/utils";

export function NoticeDetailPage({
  notice,
  previous,
  next,
}: {
  notice: Notice;
  previous: Notice | null;
  next: Notice | null;
}) {
  const { t, lang } = useLanguage();
  const x = extras[lang];
  const [copied, setCopied] = useState(false);

  const body =
    notice.body?.[lang]?.length
      ? notice.body[lang]
      : [notice.excerpt[lang]].filter(Boolean);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: notice.title[lang],
          text: notice.excerpt[lang],
          url: window.location.href,
        });
        return;
      } catch {
        // User cancelled — fall through to copy.
      }
    }
    void copyLink();
  }

  return (
    <>
      <PageHero
        eyebrow={t.pages.notices.categories[notice.category]}
        title={notice.title[lang]}
        subtitle={notice.excerpt[lang]}
        crumbs={[
          { label: t.nav.news, href: "/news/notices" },
          { label: t.pages.notices.title, href: "/news/notices" },
          { label: notice.title[lang] },
        ]}
      />

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" aria-hidden />
                {formatDate(notice.date, lang)}
              </span>
              <span className="rounded-full bg-brand-tint px-2.5 py-0.5 font-semibold text-brand-ink">
                {t.pages.notices.categories[notice.category]}
              </span>
            </div>

            {notice.image ? (
              <figure className="mt-6 overflow-hidden rounded-card border border-line bg-alt">
                <div className="relative aspect-[16/9]">
                  <Image
                    src={notice.image}
                    alt={notice.title[lang]}
                    fill
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    className="object-contain"
                    priority
                  />
                </div>
                <figcaption className="border-t border-line px-4 py-2 text-xs text-muted">
                  {x.notices.imageNotice}
                </figcaption>
              </figure>
            ) : null}

            <div className="mt-6 space-y-4 text-[15px] leading-8 text-body">
              {body.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {notice.sourceUrl ? (
              <a
                href={notice.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-line bg-alt px-3 py-1.5 text-xs font-semibold text-brand-ink transition hover:border-brand/40"
              >
                {notice.sourceName
                  ? `${x.misc.readAtSource} · ${notice.sourceName}`
                  : x.misc.readAtSource}
                <ExternalLink className="size-3" aria-hidden />
              </a>
            ) : null}

            {notice.attachments && notice.attachments.length > 0 ? (
              <div className="mt-8 rounded-card border border-line bg-alt/50 p-5">
                <h2 className="inline-flex items-center gap-2 text-base font-semibold">
                  <FileText className="size-4 text-brand-ink" aria-hidden />
                  {x.notices.attachments}
                </h2>
                <ul className="mt-3 space-y-2">
                  {notice.attachments.map((attachment) => (
                    <li key={attachment.file}>
                      <a
                        href={attachment.file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3 text-sm transition hover:border-brand/40 hover:bg-brand-tint/40"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-heading">
                            {attachment.name[lang]}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {attachment.fileType}
                            {attachment.size ? ` · ${attachment.size}` : ""}
                          </span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand-ink">
                          <Download className="size-4" aria-hidden />
                          {x.notices.downloadAttachment}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-5">
              <button type="button" onClick={share} className="btn-secondary">
                <Share2 className="size-4" aria-hidden />
                {x.notices.share}
              </button>
              <button type="button" onClick={copyLink} className="btn-secondary">
                {copied ? (
                  <Check className="size-4" aria-hidden />
                ) : (
                  <Link2 className="size-4" aria-hidden />
                )}
                {copied ? x.notices.copied : x.notices.copyLink}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary"
              >
                <Printer className="size-4" aria-hidden />
                {x.notices.print}
              </button>
            </div>

            <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label={t.pages.notices.title}>
              {previous ? (
                <Link
                  href={`/news/notices/${previous.slug}`}
                  className="card group flex flex-col gap-1 p-4 transition hover:border-brand/40"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
                    <ArrowLeft className="size-3.5" aria-hidden />
                    {x.notices.previous}
                  </span>
                  <span className="line-clamp-2 text-sm font-medium text-heading group-hover:text-brand-ink">
                    {previous.title[lang]}
                  </span>
                </Link>
              ) : (
                <span aria-hidden />
              )}
              {next ? (
                <Link
                  href={`/news/notices/${next.slug}`}
                  className="card group flex flex-col gap-1 p-4 text-right transition hover:border-brand/40 sm:col-start-2"
                >
                  <span className="inline-flex items-center justify-end gap-1.5 text-xs font-semibold text-muted">
                    {x.notices.next}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </span>
                  <span className="line-clamp-2 text-sm font-medium text-heading group-hover:text-brand-ink">
                    {next.title[lang]}
                  </span>
                </Link>
              ) : null}
            </nav>

            <Link href="/news/notices" className="btn-solid mt-8">
              <ArrowLeft className="size-4" aria-hidden />
              {x.notices.back}
            </Link>
          </article>
        </div>
      </section>
    </>
  );
}
