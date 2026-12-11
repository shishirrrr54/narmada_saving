"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  HandCoins,
  Send,
  Shield,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";
import { DigitalServiceButtons } from "@/components/ui/DigitalServiceButtons";
import { SchemeRates } from "@/components/pages/SchemeRates";
import { cn } from "@/lib/utils";

const icons = {
  wallet: Wallet,
  "hand-coins": HandCoins,
  send: Send,
  shield: Shield,
};

export function SchemeDetailPage({ slug }: { slug: string }) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { schemes } = content;
  const scheme = schemes.find((item) => item.slug === slug);

  if (!scheme) return null;

  const Icon = icons[scheme.icon];
  const steps = [
    t.pages.services.step1,
    t.pages.services.step2,
    t.pages.services.step3,
    t.pages.services.step4,
  ];

  return (
    <>
      <PageHero
        eyebrow={t.nav.services}
        title={scheme.title[lang]}
        subtitle={scheme.summary[lang]}
        crumbs={[
          { label: t.nav.services, href: "/services" },
          { label: scheme.title[lang] },
        ]}
      />

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-8">
            <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-card border border-line bg-brand-tint shadow-card" data-reveal>
              {scheme.image ? (
                <>
                  <Image
                    src={scheme.image}
                    alt={scheme.imageAlt[lang]}
                    fill
                    priority
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-footer/45 to-transparent" aria-hidden />
                </>
              ) : null}
              <span className={`relative flex size-12 items-center justify-center rounded-2xl bg-white/90 text-brand-ink shadow-card ${scheme.image ? "absolute left-4 top-4" : ""}`}>
                <Icon className="size-6" aria-hidden />
              </span>
            </div>

            <div className="prose-coop mt-8" data-reveal>
              <h2>{t.pages.services.overview}</h2>
              <p>{scheme.intro[lang]}</p>
            </div>

            <div className="mt-10" data-reveal>
              <h2 className="text-2xl font-semibold">{t.pages.services.features}</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {scheme.features.map((feature) => (
                  <li
                    key={feature.en}
                    className="flex items-start gap-2.5 rounded-xl border border-line bg-card px-4 py-3 text-sm text-body"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-grow" aria-hidden />
                    {feature[lang]}
                  </li>
                ))}
              </ul>
            </div>

            <SchemeRates slug={scheme.slug} />

            <div className="mt-10 grid gap-6 sm:grid-cols-2" data-reveal>
              <div className="rounded-card border border-line bg-alt/60 p-5">
                <h2 className="text-lg font-semibold">{t.pages.services.eligibility}</h2>
                <ul className="mt-4 space-y-2.5">
                  {scheme.eligibility.map((item) => (
                    <li key={item.en} className="flex items-start gap-2 text-sm leading-6 text-body">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                      {item[lang]}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-card border border-line bg-alt/60 p-5">
                <h2 className="text-lg font-semibold">{t.pages.services.documents}</h2>
                <ul className="mt-4 space-y-2.5">
                  {scheme.documents.map((item) => (
                    <li key={item.en} className="flex items-start gap-2 text-sm leading-6 text-body">
                      <FileText className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                      {item[lang]}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10" data-reveal>
              <h2 className="text-2xl font-semibold">{t.pages.services.howToJoin}</h2>
              <ol className="mt-5 space-y-3">
                {steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3 rounded-xl border border-line bg-card p-4">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xs font-bold text-brand-ink">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-6 text-body">{step}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-heading">
              <ClipboardList className="mt-0.5 size-4 shrink-0 text-gold-hover" aria-hidden />
              <p>{t.pages.services.ratesNote}</p>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-4">
              <div className="card p-6">
                <h2 className="text-lg font-semibold">{t.pages.about.ctaTitle}</h2>
                <p className="mt-2 text-sm leading-6 text-body">{t.pages.about.ctaText}</p>
                <div className="mt-5 space-y-2">
                  <Link href="/contact" className="btn-solid w-full">
                    {t.pages.services.talkToUs}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <Link href="/tools/emi-calculator" className="btn-secondary w-full">
                    {t.tools.emi.title}
                  </Link>
                </div>
              </div>

              <DigitalServiceButtons compact />

              <div className="card p-5">
                <h2 className="text-sm font-semibold">{t.pages.services.otherServices}</h2>
                <ul className="mt-3 space-y-1.5">
                  {schemes
                    .filter((item) => item.slug !== scheme.slug)
                    .map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/services/${item.slug}`}
                          className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm text-body transition hover:bg-brand-tint hover:text-brand-ink"
                        >
                          {item.title[lang]}
                          <ArrowRight className="size-3.5" aria-hidden />
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>

              <div className={cn("rounded-card border p-5 text-xs leading-6", "border-line bg-alt/70 text-muted")}>
                {t.pages.services.disclaimer}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
