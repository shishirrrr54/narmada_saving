"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { cn } from "@/lib/utils";

const DURATION = 6500;

export function HeroCarousel() {
  const { lang, t } = useLanguage();
  const { content } = useSiteContent();
  const heroSlides = content.heroSlides.filter((slide) => slide.image.trim());
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(media.matches);
    const onChange = () => setReduceMotion(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const go = useCallback((next: number) => {
    if (heroSlides.length > 0) {
      setIndex((next + heroSlides.length) % heroSlides.length);
    }
  }, [heroSlides.length]);

  useEffect(() => {
    if (paused || reduceMotion || heroSlides.length < 2) return;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % heroSlides.length);
    }, DURATION);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduceMotion, heroSlides.length]);

  if (heroSlides.length === 0) return null;

  const currentIndex = index % heroSlides.length;
  const slide = heroSlides[currentIndex];
  const hasSecondary = "ctaSecondary" in slide;
  const secondary = hasSecondary ? slide.ctaSecondary : null;
  const secondaryHref = "hrefSecondary" in slide ? slide.hrefSecondary : null;

  return (
    <section
      ref={regionRef}
      className="relative isolate overflow-hidden bg-footer"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(currentIndex - 1);
        if (event.key === "ArrowRight") go(currentIndex + 1);
      }}
      tabIndex={-1}
    >
      <div className="relative min-h-[540px] sm:min-h-[580px] lg:min-h-[630px]">
        {heroSlides.map((item, itemIndex) => (
          <div
            key={item.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              itemIndex === currentIndex ? "opacity-100" : "opacity-0",
            )}
            aria-hidden={itemIndex !== index}
          >
            <Image
              src={item.image}
              alt={item.alt[lang]}
              fill
              priority={itemIndex === 0}
              sizes="100vw"
              className="object-cover"
            />
          </div>
        ))}

        <div className="absolute inset-0 bg-hero-overlay" aria-hidden />
        <div
          className="absolute inset-0 bg-gradient-to-t from-footer/70 via-transparent to-transparent"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-20 top-10 size-72 rounded-full border border-white/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-32 top-0 size-96 rounded-full border border-white/5"
          aria-hidden
        />

        <div className="container-page relative flex min-h-[540px] flex-col justify-center py-12 sm:min-h-[580px] lg:min-h-[630px]">
          <div key={slide.id} className="max-w-3xl animate-fade-up">
            {slide.eyebrow[lang].trim() ? (
              <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur">
                <ShieldCheck className="size-3.5 text-gold" aria-hidden />
                {slide.eyebrow[lang]}
              </p>
            ) : null}

            <h1 className="mt-5 text-pretty text-[clamp(2.3rem,1.65rem+2.6vw,4.4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white">
              {slide.title[lang]}
            </h1>
            <span
              className="mt-5 block h-1.5 w-20 rounded-full bg-gradient-to-r from-gold via-white/80 to-transparent"
              aria-hidden
            />
            <p className="mt-5 max-w-xl text-base font-medium leading-7 text-white/80 sm:text-lg sm:leading-8">
              {slide.text[lang]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={slide.href} className="btn-primary">
                {slide.cta[lang]}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              {secondary && secondaryHref ? (
                <Link href={secondaryHref} className="btn-white">
                  {secondary[lang]}
                </Link>
              ) : null}
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {heroSlides.map((item, dotIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(dotIndex)}
                  aria-label={`${t.home.hero.slideLabel} ${dotIndex + 1}`}
                  aria-current={dotIndex === currentIndex}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    dotIndex === currentIndex
                      ? "w-9 bg-gold"
                      : "w-4 bg-white/35 hover:bg-white/60",
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(currentIndex - 1)}
                aria-label={t.common.previous}
                className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? t.home.hero.play : t.home.hero.pause}
                aria-pressed={paused}
                className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
              >
                {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
              </button>
              <button
                type="button"
                onClick={() => go(currentIndex + 1)}
                aria-label={t.common.next}
                className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {`${t.home.hero.slideLabel} ${currentIndex + 1} / ${heroSlides.length}: ${slide.title[lang]}`}
          </p>
        </div>
      </div>
    </section>
  );
}
