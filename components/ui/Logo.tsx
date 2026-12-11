"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { cn } from "@/lib/utils";

export function Logo({
  light = false,
  compact = false,
}: {
  light?: boolean;
  compact?: boolean;
}) {
  const { lang } = useLanguage();
  const { content } = useSiteContent();
  const site = content.site;
  const short = lang === "ne" ? site.shortName.ne : site.shortName.en;
  const sub =
    lang === "ne"
      ? "बचत तथा ऋण सहकारी लिमिटेड"
      : "Co-operative Ltd.";

  return (
    <Link
      href="/"
      className="group flex items-center gap-3 rounded-xl"
      aria-label={
        lang === "ne"
          ? `${site.name.ne} — गृहपृष्ठ`
          : `${site.name.en} — home`
      }
    >
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-card ring-2 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105",
          compact ? "size-10" : "size-12",
          light ? "ring-white/30" : "ring-brand/25",
        )}
      >
        {site.logo.src ? (
          <Image
            src={site.logo.src}
            alt={site.logo.alt}
            width={96}
            height={96}
            priority={!light}
            className="size-full object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 48 48"
            className="h-8 w-8 text-brand"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 29c4-5 7-5 11 0s7 5 11 0 7-5 10 0"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M8 22c4-5 7-5 11 0s7 5 11 0 7-5 10 0"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity=".72"
            />
            <path
              d="M8 36c4-5 7-5 11 0s7 5 11 0 7-5 10 0"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity=".45"
            />
          </svg>
        )}
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block truncate font-bold leading-tight tracking-[-0.01em]",
            compact ? "text-base" : "text-[15px] sm:text-base 2xl:text-lg",
            light ? "text-white" : "text-heading",
          )}
        >
          {short}
        </span>
        <span
          className={cn(
            "mt-0.5 block truncate font-bold uppercase leading-tight tracking-[0.14em]",
            compact ? "text-[9px]" : "text-[10px] sm:text-[11px]",
            light ? "text-white/80" : "text-brand-ink",
          )}
        >
          {sub}
        </span>
      </span>
    </Link>
  );
}
