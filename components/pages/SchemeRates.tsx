"use client";

import {
  ArrowUpRight,
  BadgePercent,
  HandCoins,
  Shield,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { RateTable } from "@/components/ui/RateTable";
import { savingAccounts } from "@/lib/data";

const accountIcons = {
  wallet: Wallet,
  "hand-coins": HandCoins,
  send: ArrowUpRight,
  shield: Shield,
};

export function SchemeRates({ slug }: { slug: string }) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { rates } = content;

  if (slug === "saving-schemes") {
    return (
      <div className="mt-10 space-y-8 border-t border-line pt-8" data-reveal>
        <div className="flex items-start gap-3 rounded-card border border-line bg-alt/60 p-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
            <BadgePercent className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-heading">
              {t.pages.rates.savingsIntroTitle}
            </h2>
            <p className="mt-2 text-sm leading-7 text-body">
              {t.pages.rates.savingsIntro}
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-heading">
            {t.pages.rates.savingsTypesTitle}
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {savingAccounts.map((account) => {
              const Icon = accountIcons[account.icon];
              return (
                <article
                  key={account.id}
                  className="card card-lift flex flex-col p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="rounded-full bg-brand px-3 py-1 text-sm font-semibold text-white">
                      {account.rate}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-heading">
                    {account.title[lang]}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-body">
                    {account.summary[lang]}
                  </p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
                    {t.pages.rates.benefits}
                  </p>
                  <ul className="mt-2 space-y-2 border-t border-line pt-3">
                    {account.points.map((point, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm leading-6 text-body"
                      >
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-grow"
                          aria-hidden
                        />
                        {point[lang]}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>

        <RateTable table={rates.savingDeposit} lang={lang} />

        <div className="rounded-card border border-line bg-card p-5">
          <h2 className="text-lg font-semibold text-heading">
            {t.pages.rates.generalTermsTitle}
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-body">
            {t.pages.rates.generalTerms.map((term, index) => (
              <li key={index}>{term}</li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  if (slug === "term-deposit") {
    return (
      <div className="mt-10 border-t border-line pt-8" data-reveal>
        <RateTable table={rates.termDeposit} lang={lang} />
      </div>
    );
  }

  if (slug === "loans") {
    return (
      <div className="mt-10 border-t border-line pt-8" data-reveal>
        <RateTable table={rates.loan} lang={lang} />
      </div>
    );
  }

  return null;
}
