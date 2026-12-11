"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  CalendarDays,
  CalendarRange,
  Download,
  ExternalLink,
  Eye,
  HandCoins,
  Link2,
  Megaphone,
  Quote,
  Send,
  Shield,
  Target,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { NoticePopup } from "@/components/home/NoticePopup";
import { EmptyState } from "@/components/ui/EmptyState";
import { RegistrationCard } from "@/components/ui/RegistrationCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { extras } from "@/lib/translations";
import { cn, formatDate } from "@/lib/utils";

const schemeIcons = {
  wallet: Wallet,
  "hand-coins": HandCoins,
  send: Send,
  shield: Shield,
};

const toolIcons = {
  calculator: Calculator,
  "arrow-left-right": ArrowLeftRight,
  "calendar-days": CalendarDays,
  link: Link2,
  download: Download,
  megaphone: Megaphone,
  calendar: CalendarRange,
};

export function HomePage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { chairman, gallery, notices, quickToolLinks, schemes, rates } = content;
  const site = content.site;
  const x = extras[lang];
  const [chairpersonPhotoFailed, setChairpersonPhotoFailed] = useState(false);
  const chairperson = chairman.chairperson;
  const chairpersonMessage =
    (lang === "en" ? chairperson.message_en : chairperson.message_ne).trim();
  const chairpersonQuote =
    (lang === "en" ? chairperson.quote_en : chairperson.quote_ne).trim() ||
    chairpersonMessage.split(/\n{2,}/)[0]?.trim() ||
    "";
  const latestNotice = [...notices].sort((a, b) => {
    const weight = (notice: (typeof notices)[number]) =>
      (notice.pinned ? 2 : 0) + (notice.category === "interestRate" ? 1 : 0);
    const byWeight = weight(b) - weight(a);
    return byWeight !== 0 ? byWeight : b.date.localeCompare(a.date);
  })[0] ?? null;
  const latestNotices = [...notices]
    .filter((notice) => notice.id !== latestNotice?.id)
    .sort((a, b) => {
      const weight = (notice: (typeof notices)[number]) =>
        (notice.pinned ? 2 : 0) + (notice.important ? 1 : 0);
      const byWeight = weight(b) - weight(a);
      return byWeight !== 0 ? byWeight : b.date.localeCompare(a.date);
    })
    .slice(0, 3);
  const featuredNotices = [latestNotice, ...latestNotices]
    .filter((notice): notice is NonNullable<typeof latestNotice> => Boolean(notice))
    .slice(0, 3);

  const toPct = (value: string) => Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0;
  const rateHighlights = [
    {
      label: t.nav.savings,
      value: Math.max(...rates.savingDeposit.rows.map((row) => toPct(row.rate))),
    },
    {
      label: t.nav.termDeposit,
      value: Math.max(...rates.termDeposit.rows.map((row) => toPct(row.rate))),
    },
    {
      label: t.nav.loans,
      value: Math.min(...rates.loan.rows.map((row) => toPct(row.rate))),
    },
  ];

  return (
    <>
      {site.features.noticeModal ? <NoticePopup /> : null}
      <HeroCarousel />

      {/* Welcome */}
      <section className="section">
        <div className="container-page grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7" data-reveal>
            <SectionHeading
              eyebrow={t.home.welcome.eyebrow}
              title={t.home.welcome.title}
            />
            <p className="mt-6 max-w-2xl text-base font-medium leading-8 text-heading">
              {t.home.welcome.lead}
            </p>
            <p className="mt-4 max-w-2xl text-[15px] leading-7 text-body">
              {t.home.welcome.body}
            </p>

            <div className="mt-8 grid max-w-2xl gap-6 border-t border-line pt-6 sm:grid-cols-2 sm:gap-8">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand-ink">
                  <Target className="size-4" aria-hidden />
                  {t.home.welcome.mission}
                </h3>
                <p className="mt-2 text-sm leading-6 text-body">
                  {t.home.welcome.missionText}
                </p>
              </div>
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand-ink">
                  <Eye className="size-4" aria-hidden />
                  {t.home.welcome.vision}
                </h3>
                <p className="mt-2 text-sm leading-6 text-body">
                  {t.home.welcome.visionText}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/about" className="btn-solid">
                {t.home.welcome.learnMoreAbout}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5" id="registration" data-reveal data-reveal-delay="1">
            <RegistrationCard />
          </div>
        </div>
      </section>

      {/* Schemes */}
      <section className="section">
        <div className="container-page">
          <SectionHeading
            eyebrow={t.home.schemes.eyebrow}
            title={t.home.schemes.title}
            description={t.home.schemes.subtitle}
            reveal
            action={
              <Link href="/services" className="btn-secondary">
                {t.home.schemes.exploreAll}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {schemes.map((scheme, index) => {
              const Icon = schemeIcons[scheme.icon];
              return (
                <Link
                  key={scheme.slug}
                  href={`/services/${scheme.slug}`}
                  className="card card-lift group relative overflow-hidden p-6"
                  data-reveal
                  data-reveal-delay={String((index % 3) + 1)}
                >
                  <span
                    className={cn(
                      "flex size-12 items-center justify-center rounded-2xl",
                      scheme.accent === "brand" && "bg-brand-tint text-brand-ink",
                      scheme.accent === "grow" && "bg-grow-tint text-grow-ink",
                      scheme.accent === "gold" && "bg-gold/20 text-gold-hover",
                    )}
                  >
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{scheme.title[lang]}</h3>
                  <p className="mt-2 text-sm leading-6 text-body">
                    {scheme.summary[lang]}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
                    {t.home.schemes.readMore}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="mt-6 text-xs leading-6 text-muted">{t.pages.services.disclaimer}</p>
        </div>
      </section>

      {/* Rates at a glance */}
      <section className="section-tight border-y border-line bg-brand-tint/40">
        <div className="container-page">
          <div className="grid items-center gap-8 rounded-card border border-line bg-card p-6 shadow-card sm:p-8 lg:grid-cols-2 lg:gap-12">
            <div data-reveal>
              <SectionHeading
                eyebrow={t.pages.rates.eyebrow}
                title={t.pages.rates.title}
                description={t.pages.rates.subtitle}
              />
              <Link href="/rates" className="btn-primary mt-6">
                {t.pages.rates.viewRates}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div
              className="grid grid-cols-3 gap-3 sm:gap-4"
              data-reveal
              data-reveal-delay="1"
            >
              {rateHighlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-line bg-alt/60 p-4 text-center"
                >
                  <span className="block text-2xl font-bold text-brand-ink sm:text-3xl">
                    {item.value.toFixed(2)}%
                  </span>
                  <span className="mt-1 block text-[11px] font-medium leading-5 text-muted sm:text-xs">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Leadership */}
      {site.features.chairmanMessage ? (
        <section className="section-tight border-y border-line bg-alt/60">
          <div className="container-page grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4" data-reveal>
              <div className="relative mx-auto max-w-xs overflow-hidden rounded-card border border-line bg-card p-6 text-center shadow-card">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-brand-tint/70 to-transparent"
                  aria-hidden
                />
                <div className="relative mx-auto mt-2 w-fit">
                  <div className="relative size-36 rounded-full bg-brand-tint p-1 ring-1 ring-brand/20 sm:size-40">
                    <div className="size-full overflow-hidden rounded-full bg-card">
                      <Image
                        src={
                          chairpersonPhotoFailed || !chairperson.image
                            ? "/images/avatar-placeholder.svg"
                            : chairperson.image
                        }
                        alt={chairperson.imageAlt[lang]}
                        width={320}
                        height={320}
                        className="size-full object-cover"
                        onError={() => setChairpersonPhotoFailed(true)}
                      />
                    </div>
                  </div>
                </div>
                <p className="relative mt-5 text-lg font-bold text-heading">
                  {chairperson.name[lang]}
                </p>
                <p className="relative mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-ink">
                  {chairperson.role[lang]}
                </p>
              </div>
            </div>

            <div className="lg:col-span-8" data-reveal data-reveal-delay="1">
              <SectionHeading
                eyebrow={t.home.chairman.eyebrow}
                title={t.home.chairman.title}
              />
              {chairpersonQuote ? (
                <div className="mt-6 flex gap-4">
                  <Quote className="size-8 shrink-0 text-brand/20" aria-hidden />
                  <p className="text-[15px] leading-8 text-body">{chairpersonQuote}</p>
                </div>
              ) : null}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/about/chairman-message" className="btn-solid">
                  {x.chairman.readFull}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Notices */}
      <section className="section-tight">
        <div className="container-page">
          <SectionHeading
            eyebrow={t.home.news.eyebrow}
            title={t.home.news.title}
            description={t.home.news.subtitle}
            reveal
            action={
              <Link href="/news/notices" className="btn-secondary">
                {t.home.news.viewAllNotices}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />

          {featuredNotices.length > 0 ? (
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {featuredNotices.map((notice, index) => (
                <li
                  key={notice.id}
                  className="card card-lift p-5"
                  data-reveal
                  data-reveal-delay={String((index % 3) + 1)}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-ink">
                    {t.pages.notices.categories[notice.category]}
                  </p>
                  <h3 className="mt-3 text-lg font-bold leading-snug">
                    <Link
                      href={`/news/notices/${notice.slug}`}
                      className="rounded hover:text-brand-ink"
                    >
                      {notice.title[lang]}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-body">
                    {notice.excerpt[lang]}
                  </p>
                  <p className="mt-4 text-xs text-muted">
                    {formatDate(notice.date, lang)}
                  </p>
                  <Link
                    href={`/news/notices/${notice.slug}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink"
                  >
                    {t.common.readMore}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                  {notice.sourceUrl ? (
                    <a
                      href={notice.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 flex items-center gap-1.5 text-xs font-medium text-muted hover:text-brand-ink hover:underline"
                    >
                      {x.misc.readAtSource}
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8" data-reveal>
              <EmptyState
                tone="brand"
                icon={<Megaphone className="size-6" aria-hidden />}
                title={t.home.news.emptyTitle}
                text={t.home.news.emptyText}
                action={
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <Link href="/news/notices" className="btn-solid">
                      {t.home.news.viewAllNotices}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                    <Link href="/contact" className="btn-secondary">
                      {t.home.news.contactCta}
                    </Link>
                  </div>
                }
              />
            </div>
          )}
        </div>
      </section>

      {/* Quick tools */}
      <section className="section-tight border-y border-line bg-alt/60">
        <div className="container-page">
          <SectionHeading
            eyebrow={t.home.tools.eyebrow}
            title={t.home.tools.title}
            description={t.home.tools.subtitle}
            reveal
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickToolLinks.slice(0, 4).map((tool, index) => {
              const Icon = toolIcons[tool.icon];
              return (
                <li key={tool.key} data-reveal data-reveal-delay={String((index % 3) + 1)}>
                  <Link
                    href={tool.href}
                    className="card group flex h-full items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink transition group-hover:bg-brand group-hover:text-white">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-heading">
                        {t.home.tools.items[tool.key]}
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-muted">
                        {t.home.tools.descriptions[tool.key]}
                      </span>
                    </span>
                    <ArrowRight
                      className="mt-1 size-4 shrink-0 text-brand-ink transition group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Gallery preview */}
      <section className="section">
        <div className="container-page">
          <SectionHeading
            title={t.pages.gallery.title}
            description={t.pages.gallery.subtitle}
            reveal
            action={
              <Link href="/gallery" className="btn-secondary">
                {t.common.viewAll}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {gallery.filter((image) => image.src.trim()).slice(0, 4).map((image) => (
              <Link
                key={image.id}
                href="/gallery"
                className="group relative aspect-[4/3] overflow-hidden rounded-card border border-line"
                data-reveal
              >
                <Image
                  src={image.src}
                  alt={image.alt[lang]}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-footer/60 to-transparent opacity-70" aria-hidden />
              </Link>
            ))}
          </div>
          <p className="mt-5 text-xs leading-6 text-muted">{t.pages.gallery.note}</p>
        </div>
      </section>

    </>
  );
}
