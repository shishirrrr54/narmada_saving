"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, ImageIcon, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/lib/site-content";

type GalleryCategory = SiteContent["galleryCategories"][number];

export function GalleryPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { gallery, galleryCategories } = content;
  const [category, setCategory] = useState<GalleryCategory>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const uploadedImages = gallery.filter((image) => image.src.trim());

  const filtered = useMemo(
    () =>
      uploadedImages.filter(
        (image) => category === "all" || image.category === category,
      ),
    [category, uploadedImages],
  );

  const active = activeIndex !== null ? filtered[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === null ? null : (current + 1) % filtered.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current === null
            ? null
            : (current - 1 + filtered.length) % filtered.length,
        );
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, filtered.length]);

  return (
    <>
      <PageHero
        eyebrow={t.nav.gallery}
        title={t.pages.gallery.title}
        subtitle={t.pages.gallery.subtitle}
        crumbs={[{ label: t.nav.gallery }]}
      />

      <section className="section">
        <div className="container-page">
          <div className="flex flex-wrap items-center gap-2" data-reveal>
            {galleryCategories.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setCategory(key);
                  setActiveIndex(null);
                }}
                aria-pressed={category === key}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-semibold transition",
                  category === key
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-surface text-body hover:border-brand/40 hover:bg-brand-tint hover:text-brand-ink",
                )}
              >
                {t.pages.gallery.filters[key]}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {filtered.length === 0 ? (
              <EmptyState
                icon={<ImageIcon className="size-6" aria-hidden />}
                title={t.common.noResults}
                text={t.pages.gallery.note}
              />
            ) : (
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {filtered.map((image, index) => (
                  <li
                    key={image.id}
                    className={cn(
                      "group relative overflow-hidden rounded-card border border-line",
                      image.span === "wide" && "col-span-2",
                      image.span === "tall" && "row-span-2",
                    )}
                    data-reveal
                  >
                    <button
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className="relative block aspect-[4/3] w-full"
                      aria-label={`${t.pages.gallery.open}: ${image.alt[lang]}`}
                    >
                      <Image
                        src={image.src}
                        alt={image.alt[lang]}
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-footer/55 to-transparent opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                      <span className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-white/90 text-heading opacity-0 shadow transition-opacity group-hover:opacity-100">
                        <Expand className="size-4" aria-hidden />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mt-6 text-xs leading-6 text-muted">{t.pages.gallery.note}</p>
        </div>
      </section>

      {active ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-footer/90 p-3 backdrop-blur sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t.pages.gallery.lightbox}
        >
          <button
            type="button"
            className="absolute inset-0 cursor-zoom-out"
            onClick={() => setActiveIndex(null)}
            aria-label={t.common.close}
          />
          <div className="relative z-10 w-full max-w-5xl">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 bg-black">
              <Image
                src={active.src}
                alt={active.alt[lang]}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 text-white">
              <p className="text-sm text-white/80">{active.alt[lang]}</p>
              <p className="shrink-0 text-xs text-white/60">
                {(activeIndex ?? 0) + 1} {t.pages.gallery.counter} {filtered.length}
              </p>
            </div>
            <div className="mt-3 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    activeIndex === null
                      ? null
                      : (activeIndex - 1 + filtered.length) % filtered.length,
                  )
                }
                aria-label={t.common.previous}
                className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
              >
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    activeIndex === null ? null : (activeIndex + 1) % filtered.length,
                  )
                }
                aria-label={t.common.next}
                className="flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label={t.common.close}
            className="absolute right-3 top-3 z-20 flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20 sm:right-6 sm:top-6"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      ) : null}
    </>
  );
}
