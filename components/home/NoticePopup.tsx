"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Megaphone, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { extras } from "@/lib/translations";
import { formatDate } from "@/lib/utils";

const SESSION_KEY = "narmada-notice-modal-dismissed";

export function NoticePopup() {
  const { lang, t } = useLanguage();
  const { content } = useSiteContent();
  const x = extras[lang];
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const notice = [...content.notices].sort((a, b) => {
    const weight = (item: (typeof content.notices)[number]) =>
      (item.pinned ? 2 : 0) + (item.category === "interestRate" ? 1 : 0);
    const byWeight = weight(b) - weight(a);
    return byWeight !== 0 ? byWeight : b.date.localeCompare(a.date);
  })[0] ?? null;

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      dismissed = false;
    }
    if (!dismissed && notice) setOpen(true);
  }, [notice]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function dismiss() {
    setOpen(false);
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Session storage may be unavailable; closing for this page is enough.
    }
  }

  if (!open || !notice) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-heading/50 p-4 backdrop-blur-sm sm:items-center"
      role="presentation"
      onClick={dismiss}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notice-popup-title"
        aria-describedby="notice-popup-text"
        className="w-full max-w-lg overflow-hidden rounded-card border border-line bg-card shadow-lift"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bg-brand-gradient px-5 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/85">
              <span className="size-1.5 rounded-full bg-gold" aria-hidden />
              {x.noticePopup.label}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={dismiss}
              aria-label={t.common.close}
              className="flex size-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <h2 id="notice-popup-title" className="mt-2 text-xl font-semibold leading-snug">
            {notice.title[lang]}
          </h2>
        </div>

        <div className="p-5">
          <p className="flex items-center gap-2 text-xs text-muted">
            <Megaphone className="size-3.5" aria-hidden />
            {t.pages.notices.categories[notice.category]} ·{" "}
            {formatDate(notice.date, lang)}
          </p>
          <p id="notice-popup-text" className="mt-3 text-sm leading-6 text-body">
            {notice.excerpt[lang]}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href={`/news/notices/${notice.slug}`}
              onClick={dismiss}
              className="btn-solid"
            >
              {x.noticePopup.view}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <button type="button" onClick={dismiss} className="btn-secondary">
              {x.noticePopup.dismiss}
            </button>
            <button type="button" onClick={dismiss} className="btn-secondary">
              {x.noticePopup.dontShow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
