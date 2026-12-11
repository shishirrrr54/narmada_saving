"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";

export function ServiceCentersPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { serviceCenters } = content;
  const site = content.site;

  return (
    <>
      <PageHero
        eyebrow={t.nav.serviceCenters}
        title={t.pages.serviceCenters.title}
        subtitle={t.pages.serviceCenters.subtitle}
        crumbs={[{ label: t.nav.serviceCenters }]}
      />

      <section className="section">
        <div className="container-page">
          <div className="grid gap-5 lg:grid-cols-3">
            {serviceCenters.map((center) => (
              <article key={center.id} className="card overflow-hidden lg:col-span-2" data-reveal>
                <div className="relative aspect-[16/9] bg-alt">
                  <Image
                    src={center.image}
                    alt={center.name[lang]}
                    fill
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-footer/60 to-transparent" aria-hidden />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-heading">
                    {t.pages.serviceCenters.headOffice}
                  </span>
                </div>
                <div className="p-6">
                  <h2 className="text-xl font-semibold">{center.name[lang]}</h2>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    <li className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                      <span className="text-body">{center.address[lang]}</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                      <a
                        href={`tel:${site.contact.phone.replace(/[^\d+]/g, "")}`}
                        className="text-body hover:text-brand-ink hover:underline"
                      >
                        {center.phone}
                      </a>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                      <span className="text-body">{center.hours[lang]}</span>
                    </li>
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={center.map}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn-solid"
                    >
                      <Navigation className="size-4" aria-hidden />
                      {t.common.getDirections}
                    </a>
                    <Link href="/contact" className="btn-secondary">
                      {t.pages.serviceCenters.contactBranch}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            ))}

          </div>
        </div>
      </section>

      <section className="section-tight border-y border-line bg-alt/60">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-semibold">{t.pages.serviceCenters.mapTitle}</h2>
              <p className="mt-3 text-sm leading-7 text-body">{t.pages.serviceCenters.mapText}</p>
              <a
                href={site.map.link}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline"
              >
                {t.common.viewOnMap}
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
              <div className="mt-6 rounded-2xl border border-line bg-card p-4 text-xs leading-6 text-muted">
                {t.common.registrationNo} {site.registrationNo}
                <br />
                {t.common.cooperativeCode} {site.cooperativeCode}
              </div>
            </div>
            <div className="lg:col-span-8">
              <div className="overflow-hidden rounded-card border border-line shadow-card">
                <iframe
                  title={t.pages.serviceCenters.mapTitle}
                  src={site.map.embed}
                  className="h-[380px] w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
