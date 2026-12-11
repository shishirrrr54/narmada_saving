"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, Home } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export type Crumb = { label: string; href?: string };

export function PageHero({
  eyebrow,
  title,
  subtitle,
  crumbs = [],
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  crumbs?: Crumb[];
  actions?: ReactNode;
}) {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden border-b border-line bg-brand-gradient">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 18%, rgba(255,255,255,.5), transparent 40%), radial-gradient(circle at 82% 12%, rgba(255,255,255,.35), transparent 34%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border border-white/10"
        aria-hidden
      />
      <div className="container-page relative animate-fade-up py-12 md:py-16">
        {crumbs.length ? (
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-white/70">
              <li>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 rounded transition hover:text-white"
                >
                  <Home className="size-3.5" aria-hidden />
                  {t.common.home}
                </Link>
              </li>
              {crumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                  <ChevronRight className="size-3.5 text-white/40" aria-hidden />
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="rounded transition hover:text-white"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-white/90">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        {eyebrow ? (
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur">
            <span className="size-1.5 rounded-full bg-gold" aria-hidden />
            {eyebrow}
          </p>
        ) : null}

        <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-balance text-[2.5rem] font-bold leading-[1.05] tracking-[-0.025em] text-white sm:text-[3.5rem]">
              {title}
            </h1>
            <span
              className="mt-5 block h-1 w-16 rounded-full bg-white/40"
              aria-hidden
            />
            {subtitle ? (
              <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-white/80 sm:text-lg">
                {subtitle}
              </p>
            ) : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      </div>
    </section>
  );
}
