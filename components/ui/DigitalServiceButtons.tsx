"use client";

import { ExternalLink, Mail, MonitorSmartphone, Smartphone } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { extras } from "@/lib/translations";
import { hasRealValue } from "@/site.config";

/**
 * Mobile banking / e-banking / webmail buttons.
 *
 * Only buttons whose URL is configured are rendered. When no URL is set the
 * component renders nothing, so the site never links to a dead service.
 */
export function DigitalServiceButtons({ compact = false }: { compact?: boolean }) {
  const { lang } = useLanguage();
  const { content } = useSiteContent();
  const digital = content.site.digital;
  const x = extras[lang].serviceButtons;

  const buttons = [
    {
      key: "mobileBanking",
      label: x.mobileBanking,
      href: digital.mobileBanking,
      icon: Smartphone,
    },
    {
      key: "eBanking",
      label: x.eBanking,
      href: digital.eBanking,
      icon: MonitorSmartphone,
    },
    {
      key: "webmail",
      label: x.webmail,
      href: digital.webmail,
      icon: Mail,
    },
  ].filter((button) => hasRealValue(button.href));

  if (buttons.length === 0) return null;

  return (
    <div className={compact ? "flex flex-wrap gap-2" : "flex flex-wrap gap-3"}>
      {buttons.map((button) => {
        const Icon = button.icon;
        return (
          <a
            key={button.key}
            href={button.href}
            target="_blank"
            rel="noopener noreferrer"
            className={
              compact
                ? "inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-xs font-semibold text-brand-ink transition hover:border-brand/40 hover:bg-brand-tint"
                : "btn-secondary"
            }
          >
            <Icon className="size-4" aria-hidden />
            {button.label}
            <ExternalLink className="size-3" aria-hidden />
          </a>
        );
      })}
    </div>
  );
}
