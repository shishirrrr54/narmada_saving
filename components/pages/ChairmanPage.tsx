"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";
import { RegistrationCard } from "@/components/ui/RegistrationCard";
import { extras } from "@/lib/translations";

export function ChairmanPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { chairman } = content;
  const chairperson = chairman.chairperson;
  const x = extras[lang].chairman;
  const [photoFailed, setPhotoFailed] = useState(false);
  const message = (
    lang === "en" ? chairperson.message_en : chairperson.message_ne
  ).trim();
  const quote = (
    lang === "en" ? chairperson.quote_en : chairperson.quote_ne
  ).trim();
  const photoSrc =
    photoFailed || !chairperson.image
      ? "/images/avatar-placeholder.svg"
      : chairperson.image;

  return (
    <>
      <PageHero
        eyebrow={t.home.chairman.eyebrow}
        title={x.title}
        subtitle={chairman.organization[lang]}
        crumbs={[
          { label: t.nav.about, href: "/about" },
          { label: t.nav.chairman },
        ]}
      />

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4" data-reveal>
            <div className="relative overflow-hidden rounded-card border border-line bg-card p-6 text-center shadow-card">
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-brand-tint/70 to-transparent"
                aria-hidden
              />
              <div className="relative mx-auto mt-4 w-fit animate-float">
                <span
                  className="pointer-events-none absolute -inset-3 rounded-full border border-brand/25 animate-pulse-ring"
                  aria-hidden
                />
                <span
                  className="pointer-events-none absolute -inset-6 rounded-full border border-gold/20"
                  aria-hidden
                />
                <div className="relative size-40 rounded-full bg-gradient-to-br from-brand via-grow to-gold p-1.5 shadow-lift sm:size-48">
                  <div className="size-full overflow-hidden rounded-full bg-card">
                    <Image
                      src={photoSrc}
                      alt={chairperson.imageAlt[lang]}
                      width={320}
                      height={320}
                      className="size-full object-cover"
                      onError={() => setPhotoFailed(true)}
                    />
                  </div>
                </div>
              </div>

              <p className="relative mt-6 text-xl font-bold text-heading">
                {chairperson.name[lang]}
              </p>
              <p className="relative mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-ink">
                {chairperson.role[lang]}
              </p>
            </div>
            <RegistrationCard compact className="mt-4" />
          </div>

          <article className="lg:col-span-8" data-reveal data-reveal-delay="1">
            {quote ? (
              <blockquote className="relative overflow-hidden rounded-card border border-brand/20 bg-brand-tint/40 p-7">
                <Quote
                  className="absolute -right-2 -top-3 size-24 text-brand/10"
                  aria-hidden
                />
                <p className="relative text-xl font-semibold leading-9 text-heading sm:text-2xl sm:leading-10">
                  {quote}
                </p>
              </blockquote>
            ) : null}

            {message ? (
              <div className="prose-coop mt-7">
                {message
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
              </div>
            ) : (
              <p className="mt-6 rounded-xl bg-alt px-4 py-3 text-sm text-body">
                {x.pending}
              </p>
            )}

            <p className="mt-8 text-sm text-muted">{x.signature}</p>
            <p className="mt-1 text-lg font-bold text-heading">
              {chairperson.name[lang]}
            </p>
            <p className="text-sm font-medium text-body">
              {chairperson.role[lang]}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/about" className="btn-secondary">
                {t.nav.about}
              </Link>
              <Link href="/about/board-of-directors" className="btn-solid">
                {t.nav.board}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
