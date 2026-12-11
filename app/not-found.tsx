"use client";

import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { siteConfig } from "@/site.config";

export default function NotFound() {
  const { t, lang } = useLanguage();

  return (
    <section className="section">
      <div className="container-page flex flex-col items-center text-center">
        <span className="flex size-20 items-center justify-center rounded-3xl bg-brand-tint text-brand-ink">
          <Compass className="size-9" aria-hidden />
        </span>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-brand-ink">
          404
        </p>
        <h1 className="mt-2 text-4xl font-semibold">{t.notFound.title}</h1>
        <p className="mt-3 max-w-md text-[15px] leading-7 text-body">{t.notFound.text}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-solid">
            <Home className="size-4" aria-hidden />
            {t.common.backToHome}
          </Link>
          <Link href="/contact" className="btn-secondary">
            {t.nav.contact}
          </Link>
        </div>
        <p className="mt-8 text-xs text-muted">
          {lang === "ne" ? siteConfig.name.ne : siteConfig.name.en}
        </p>
      </div>
    </section>
  );
}
