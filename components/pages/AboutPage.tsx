"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sprout,
  Target,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";
import { RegistrationCard } from "@/components/ui/RegistrationCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

const valueIcons = {
  shield: ShieldCheck,
  users: Users,
  sprout: Sprout,
  "heart-handshake": HeartHandshake,
};

export function AboutPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { gallery, schemes, values } = content;
  const site = content.site;
  const featureImage = gallery.find((image) => image.src.trim());

  return (
    <>
      <PageHero
        eyebrow={t.pages.about.registrationTitle}
        title={t.pages.about.title}
        subtitle={t.pages.about.subtitle}
        crumbs={[{ label: t.nav.about }]}
      />

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7" data-reveal>
            <SectionHeading
              eyebrow={`${site.province[lang]} · ${site.district[lang]}`}
              title={t.pages.about.introTitle}
            />
            <p className="mt-6 text-[15px] leading-8 text-body">{t.pages.about.intro}</p>
            <p className="mt-4 text-[15px] leading-8 text-body">{t.home.welcome.lead}</p>
            <p className="mt-4 text-[15px] leading-8 text-body">{t.home.welcome.body}</p>

          </div>

          <div className="lg:col-span-5" data-reveal data-reveal-delay="1">
            <div className="relative overflow-hidden rounded-card border border-line shadow-card">
              {featureImage ? (
                <div className="relative aspect-[4/3]">
                  <Image
                    src={featureImage.src}
                    alt={featureImage.alt[lang]}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-footer/70 via-transparent to-transparent" aria-hidden />
                  <p className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 text-sm font-medium text-white">
                    <MapPin className="size-4 text-gold" aria-hidden />
                    {t.pages.contact.postalValue}
                  </p>
                </div>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-brand-tint px-6 text-center text-sm text-brand-ink">
                  {t.pages.gallery.note}
                </div>
              )}
            </div>
            <RegistrationCard className="mt-4" />
          </div>
        </div>
      </section>

      <section className="section-tight border-y border-line bg-alt/60">
        <div className="container-page">
          <SectionHeading
            title={t.pages.about.memberServicesTitle}
            description={t.pages.about.memberServicesIntro}
            align="center"
          />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <li className="card p-5">
              <h3 className="text-sm font-semibold">
                {t.pages.about.sharesTitle}
              </h3>
              <p className="mt-2 text-sm leading-6 text-body">
                {t.pages.about.sharesText}
              </p>
            </li>
            <li className="card p-5">
              <h3 className="text-sm font-semibold">
                {t.pages.about.savingsTitle}
              </h3>
              <p className="mt-2 text-sm leading-6 text-body">
                {t.pages.about.savingsText}
              </p>
            </li>
            <li className="card p-5">
              <h3 className="text-sm font-semibold">
                {t.pages.about.loansTitle}
              </h3>
              <p className="mt-2 text-sm leading-6 text-body">
                {t.pages.about.loansText}
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section-tight border-y border-line bg-alt/60">
        <div className="container-page">
          <SectionHeading
            title={t.pages.about.valuesTitle}
            align="center"
          />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = valueIcons[value.icon];
              return (
                <li
                  key={value.key}
                  className="card card-lift p-5"
                  data-reveal
                  data-reveal-delay={String(index + 1)}
                >
                  <span className="icon-tile">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">
                    {t.pages.about.values[value.key]}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-body">
                    {
                      {
                        trust: t.pages.about.values.trustText,
                        inclusion: t.pages.about.values.inclusionText,
                        selfReliance: t.pages.about.values.selfRelianceText,
                        community: t.pages.about.values.communityText,
                      }[value.key]
                    }
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5" data-reveal>
              <SectionHeading title={t.pages.about.servicesTitle} />
              <p className="mt-5 text-[15px] leading-8 text-body">
                {t.pages.about.servicesText}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-card p-4">
                  <Target className="size-5 text-brand-ink" aria-hidden />
                  <p className="mt-2 text-sm font-semibold">{t.home.welcome.mission}</p>
                  <p className="mt-1 text-xs leading-5 text-body">
                    {t.home.welcome.missionText}
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-card p-4">
                  <Eye className="size-5 text-grow-ink" aria-hidden />
                  <p className="mt-2 text-sm font-semibold">{t.home.welcome.vision}</p>
                  <p className="mt-1 text-xs leading-5 text-body">
                    {t.home.welcome.visionText}
                  </p>
                </div>
              </div>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7" data-reveal data-reveal-delay="1">
              {schemes.map((scheme) => (
                <li key={scheme.slug}>
                  <Link
                    href={`/services/${scheme.slug}`}
                    className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift"
                  >
                    <h3 className="text-base font-semibold">{scheme.title[lang]}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-body">
                      {scheme.summary[lang]}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
                      {t.common.learnMore}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-card bg-brand-gradient p-8 text-white sm:p-12">
            <div
              className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full border border-white/15"
              aria-hidden
            />
            <div className="relative max-w-2xl">
              <h2 className="text-2xl font-semibold sm:text-3xl">{t.pages.about.ctaTitle}</h2>
              <p className="mt-3 text-sm leading-7 text-white/80">{t.pages.about.ctaText}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/contact" className="btn-primary">
                  {t.pages.about.ctaButton}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link href="/service-centers" className="btn-white">
                  {t.nav.serviceCenters}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
