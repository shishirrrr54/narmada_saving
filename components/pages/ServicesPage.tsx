"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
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
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

const icons = {
  wallet: Wallet,
  "hand-coins": HandCoins,
  send: Send,
  shield: Shield,
};

export function ServicesPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { schemes } = content;

  return (
    <>
      <PageHero
        eyebrow={t.nav.services}
        title={t.pages.services.title}
        subtitle={t.pages.services.subtitle}
        crumbs={[{ label: t.nav.services }]}
      />

      <section className="section-tight">
        <div className="container-page">
          <div className="rounded-card border border-line bg-alt/60 p-6 sm:p-8" data-reveal>
            <p className="text-[15px] leading-8 text-body">{t.pages.services.intro}</p>
            <p className="mt-3 text-xs leading-6 text-muted">{t.pages.services.disclaimer}</p>
            <div className="mt-5">
              <DigitalServiceButtons />
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="container-page space-y-6">
          {schemes.map((scheme, index) => {
            const Icon = icons[scheme.icon];
            return (
              <article
                key={scheme.slug}
                className="card grid overflow-hidden lg:grid-cols-12"
                data-reveal
                data-reveal-delay={String((index % 3) + 1)}
              >
                <div
                  className={cn(
                    "relative min-h-[220px] bg-brand-tint lg:col-span-5",
                    index % 2 === 1 && "lg:order-2",
                  )}
                >
                  {scheme.image ? (
                    <>
                      <Image
                        src={scheme.image}
                        alt={scheme.imageAlt[lang]}
                        fill
                        sizes="(min-width: 1024px) 40vw, 100vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-footer/50 to-transparent" aria-hidden />
                    </>
                  ) : null}
                  <span className={`absolute ${scheme.image ? "left-4 top-4" : "inset-0 m-auto"} flex size-11 items-center justify-center rounded-xl bg-white/90 text-brand-ink shadow-card`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                </div>

                <div className="p-6 sm:p-8 lg:col-span-7">
                  <h2 className="text-2xl font-semibold">{scheme.title[lang]}</h2>
                  <p className="mt-2 text-sm leading-6 text-body">{scheme.summary[lang]}</p>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-body/90">
                    {scheme.intro[lang]}
                  </p>

                  <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                    {scheme.features.slice(0, 4).map((feature) => (
                      <li key={feature.en} className="flex items-start gap-2 text-sm text-body">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-grow" aria-hidden />
                        {feature[lang]}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={`/services/${scheme.slug}`} className="btn-solid">
                      {t.common.viewDetails}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                    <Link href="/contact" className="btn-secondary">
                      {t.pages.services.talkToUs}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="container-page mt-8">
          <div className="flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-heading">
            <FileText className="mt-0.5 size-4 shrink-0 text-gold-hover" aria-hidden />
            <p>{t.pages.services.ratesNote}</p>
          </div>
        </div>
      </section>

      <section className="section-tight border-t border-line bg-alt/60">
        <div className="container-page">
          <SectionHeading
            title={t.pages.about.ctaTitle}
            description={t.pages.about.ctaText}
            action={
              <Link href="/contact" className="btn-primary">
                {t.pages.about.ctaButton}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
        </div>
      </section>
    </>
  );
}
