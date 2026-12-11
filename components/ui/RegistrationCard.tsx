"use client";

import {
  Building2,
  CalendarDays,
  FileCheck2,
  FileText,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { cn } from "@/lib/utils";

export function RegistrationCard({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const site = content.site;

  const rows = [
    {
      icon: FileCheck2,
      label: t.common.registrationNo,
      value: site.registrationNo,
    },
    {
      icon: Building2,
      label: t.common.cooperativeCode,
      value: site.cooperativeCode,
    },
    { icon: FileText, label: t.common.panNo, value: site.panNo },
    {
      icon: Landmark,
      label: t.common.established,
      value: lang === "ne" ? site.establishedNe : site.established,
    },
    {
      icon: CalendarDays,
      label: t.common.registeredDate,
      value: site.registrationDate,
    },
  ];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-card border border-line bg-card shadow-card",
        compact ? "p-5" : "p-6",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-grow-tint"
        aria-hidden
      />
      <div className="relative">
        <p className="inline-flex items-center gap-2 rounded-full bg-brand-tint px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-ink">
          <ShieldCheck className="size-3.5" aria-hidden />
          {t.pages.about.registrationTitle}
        </p>

        <dl className={cn("mt-4 grid gap-3", !compact && "sm:grid-cols-2")}>
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-start gap-3 rounded-xl border border-line/70 bg-alt/60 px-3.5 py-3"
            >
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-brand-ink shadow-sm">
                <row.icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-medium uppercase tracking-wide text-muted">
                  {row.label}
                </dt>
                <dd className="mt-0.5 text-sm font-semibold leading-snug text-heading">
                  {row.value}
                </dd>
              </div>
            </div>
          ))}
        </dl>

      </div>
    </div>
  );
}
