"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, HelpCircle } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";
import { cn } from "@/lib/utils";

export function FaqPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { faqs } = content;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <>
      <PageHero
        eyebrow={t.topbar.faqs}
        title={t.pages.faq.title}
        subtitle={t.pages.faq.subtitle}
        crumbs={[{ label: t.pages.faq.title }]}
      />

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="space-y-3" data-reveal>
              {faqs.map((faq, index) => {
                const isOpen = open === index;
                return (
                  <div
                    key={faq.q.en}
                    className={cn(
                      "card overflow-hidden transition",
                      isOpen && "border-brand/30 shadow-lift",
                    )}
                  >
                    <h2>
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : index)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${index}`}
                        id={`faq-button-${index}`}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                      >
                        <span className="flex items-start gap-3 text-sm font-semibold text-heading sm:text-base">
                          <HelpCircle
                            className="mt-0.5 size-5 shrink-0 text-brand-ink"
                            aria-hidden
                          />
                          {faq.q[lang]}
                        </span>
                        <ChevronDown
                          className={cn(
                            "size-5 shrink-0 text-muted transition-transform",
                            isOpen && "rotate-180 text-brand-ink",
                          )}
                          aria-hidden
                        />
                      </button>
                    </h2>
                    {isOpen ? (
                      <div
                        id={`faq-panel-${index}`}
                        role="region"
                        aria-labelledby={`faq-button-${index}`}
                        className="border-t border-line px-5 pb-5 pt-4"
                      >
                        <p className="text-sm leading-7 text-body">{faq.a[lang]}</p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="card p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-semibold">{t.pages.faq.stillHelp}</h2>
              <p className="mt-2 text-sm leading-6 text-body">{t.pages.faq.intro}</p>
              <div className="mt-5 space-y-2">
                <Link href="/contact" className="btn-solid w-full">
                  {t.pages.faq.contactCta}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link href="/survey" className="btn-secondary w-full">
                  {t.topbar.surveyGrievance}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
