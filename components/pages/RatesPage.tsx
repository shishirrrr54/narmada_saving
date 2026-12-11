"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  HandCoins,
  Shield,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";

const toPct = (value: string) =>
  Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0;

export function RatesPage() {
  const { t } = useLanguage();
  const { content } = useSiteContent();
  const { rates } = content;

  const cards = [
    {
      href: "/services/saving-schemes",
      icon: Wallet,
      title: t.nav.savings,
      caption: t.pages.rates.savingTableTitle,
      value: Math.max(...rates.savingDeposit.rows.map((row) => toPct(row.rate))),
    },
    {
      href: "/services/term-deposit",
      icon: BadgePercent,
      title: t.nav.termDeposit,
      caption: t.pages.rates.termTableTitle,
      value: Math.max(...rates.termDeposit.rows.map((row) => toPct(row.rate))),
    },
    {
      href: "/services/loans",
      icon: HandCoins,
      title: t.nav.loans,
      caption: t.pages.rates.loanTableTitle,
      value: Math.min(...rates.loan.rows.map((row) => toPct(row.rate))),
    },
  ];

  return (
    <>
      <PageHero
        eyebrow={t.pages.rates.eyebrow}
        title={t.pages.rates.title}
        subtitle={t.pages.rates.subtitle}
        crumbs={[{ label: t.nav.rates }]}
      />

      <section className="section-tight">
        <div className="container-page">
          <SectionHeading
            title={t.pages.rates.savingsIntroTitle}
            description={t.pages.rates.savingsIntro}
            reveal
          />

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {cards.map((card, index) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="card card-lift group flex flex-col p-5"
                  data-reveal
                  data-reveal-delay={String(index + 1)}
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="mt-4 text-3xl font-bold tracking-tight text-brand-ink">
                    {card.value.toFixed(2)}%
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-heading">
                    {card.title}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-body">
                    {card.caption}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
                    {t.common.readMore}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </Link>
              );
            })}
          </div>

          <p className="mt-6 flex items-start gap-2 text-xs leading-6 text-muted">
            <Shield className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
            {t.pages.rates.note}
          </p>
        </div>
      </section>

      <section className="section-tight border-t border-line">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <div className="card p-6" data-reveal>
            <h2 className="text-xl font-bold text-heading">
              {t.pages.rates.interestPolicyTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-body">
              {t.pages.rates.interestPolicyText}
            </p>
          </div>
          <div className="card p-6" data-reveal data-reveal-delay="1">
            <h2 className="text-xl font-bold text-heading">
              {t.pages.rates.importantTermsTitle}
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-body">
              {t.pages.rates.importantTerms.map((term, index) => (
                <li key={index}>{term}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section-tight border-t border-line bg-alt/60">
        <div className="container-page">
          <SectionHeading
            title={t.pages.rates.ctaTitle}
            description={t.pages.rates.ctaText}
            reveal
            action={
              <Link href="/contact" className="btn-primary">
                {t.pages.rates.ctaButton}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
        </div>
      </section>
    </>
  );
}
