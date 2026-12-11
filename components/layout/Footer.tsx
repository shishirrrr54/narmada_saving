"use client";

import Link from "next/link";
import {
  ArrowUp,
  ChevronRight,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { Logo } from "@/components/ui/Logo";
import { NewsletterForm } from "@/components/ui/NewsletterForm";
import { hasRealValue } from "@/site.config";

export function Footer() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const site = content.site;
  const year = new Date().getFullYear();

  const quickLinks = [
    { label: t.nav.about, href: "/about" },
    { label: t.nav.chairman, href: "/about/chairman-message" },
    { label: t.nav.board, href: "/about/board-of-directors" },
    { label: t.nav.notice, href: "/news/notices" },
    { label: t.footer.office, href: "/service-centers" },
    { label: t.nav.gallery, href: "/gallery" },
    { label: t.nav.contact, href: "/contact" },
  ];

  const serviceLinks = [
    { label: t.nav.savings, href: "/services/saving-schemes" },
    { label: t.nav.termDeposit, href: "/services/term-deposit" },
    { label: t.nav.loans, href: "/services/loans" },
    { label: t.nav.rates, href: "/rates" },
    { label: t.nav.onlineService, href: "/services/online-service" },
  ];

  const toolLinks = [
    { label: t.footer.emiCalculator, href: "/tools/emi-calculator" },
    { label: t.footer.dateConverter, href: "/tools/date-converter" },
    { label: t.footer.exchangeRates, href: "/tools/forex" },
    { label: t.home.tools.items.downloads, href: "/downloads" },
  ];

  const socials = [
    { label: "Facebook", href: site.social.facebook, Icon: Facebook },
    { label: "Instagram", href: site.social.instagram, Icon: Instagram },
    { label: "TikTok", href: site.social.tiktok, Icon: Music2 },
    { label: "WhatsApp", href: site.social.whatsapp, Icon: MessageCircle },
  ].filter((item) => hasRealValue(item.href));

  return (
    <footer
      aria-label={lang === "ne" ? "वेबसाइट फुटर" : "Website footer"}
      className="relative overflow-hidden border-t-4 border-gold bg-footer text-footer-text"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-gold to-brand"
        aria-hidden
      />
      <div className="container-page relative py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.45fr] lg:gap-8">
          <section aria-labelledby="footer-brand">
            <Logo light />
            <h2 id="footer-brand" className="mt-5 text-base font-semibold text-white">
              {site.name[lang]}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-7 text-footer-text/85">
              {t.footer.about}
            </p>
            {socials.length > 0 ? (
              <nav
                className="mt-5 flex flex-wrap gap-2"
                aria-label={lang === "ne" ? "सामाजिक सञ्जाल" : "Social media"}
              >
                {socials.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={label}
                    className="flex size-11 items-center justify-center rounded-xl border border-white/25 text-white transition hover:border-gold hover:bg-white/10 focus-visible:outline-white"
                  >
                    <Icon className="size-5" aria-hidden />
                  </a>
                ))}
              </nav>
            ) : null}
          </section>

          <nav aria-labelledby="footer-quick-links">
            <h2 id="footer-quick-links" className="text-sm font-bold text-gold">
              {t.footer.quickLinks}
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex min-h-11 items-center gap-1.5 rounded-md py-2 text-sm text-footer-text/90 transition hover:text-gold focus-visible:outline-white"
                  >
                    <ChevronRight className="size-3.5 shrink-0 text-gold" aria-hidden />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-services">
            <h2 id="footer-services" className="text-sm font-bold text-gold">
              {t.footer.services}
            </h2>
            <ul className="mt-3">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex min-h-11 items-center gap-1.5 rounded-md py-2 text-sm text-footer-text/90 transition hover:text-gold focus-visible:outline-white"
                  >
                    <ChevronRight className="size-3.5 shrink-0 text-gold" aria-hidden />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="mt-5 text-sm font-bold text-gold">
              {t.footer.toolsTitle}
            </h3>
            <ul className="mt-2">
              {toolLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex min-h-11 items-center gap-1.5 rounded-md py-2 text-sm text-footer-text/90 transition hover:text-gold focus-visible:outline-white"
                  >
                    <ChevronRight className="size-3.5 shrink-0 text-gold" aria-hidden />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section aria-labelledby="footer-contact">
            <h2 id="footer-contact" className="text-sm font-bold text-gold">
              {t.nav.contact}
            </h2>
            <address className="mt-3 space-y-3 not-italic text-sm">
              <p className="flex items-start gap-2.5 text-footer-text/90">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <span>{site.address[lang]}</span>
              </p>
              <a
                href={`tel:${site.contact.phone.replace(/[^\d+]/g, "")}`}
                className="flex min-h-11 items-center gap-2.5 rounded-md text-footer-text/90 transition hover:text-gold focus-visible:outline-white"
              >
                <Phone className="size-4 shrink-0 text-gold" aria-hidden />
                {site.contact.phone}
              </a>
              <a
                href={`mailto:${site.contact.email}`}
                className="flex min-h-11 items-center gap-2.5 break-all rounded-md text-footer-text/90 transition hover:text-gold focus-visible:outline-white"
              >
                <Mail className="size-4 shrink-0 text-gold" aria-hidden />
                {site.contact.email}
              </a>
              <p className="flex items-start gap-2.5 text-footer-text/90">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <span>{site.contact.officeHours[lang]}</span>
              </p>
              <a
                href={site.map.link}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-gold underline-offset-4 hover:underline focus-visible:outline-white"
              >
                <MapPin className="size-4" aria-hidden />
                {t.footer.viewOnMap}
              </a>
            </address>

            <div className="mt-5 border-t border-white/20 pt-4">
              <h3 className="text-sm font-bold text-gold">{t.footer.newsletter}</h3>
              <p className="mt-1 text-xs leading-5 text-footer-text/90">
                {t.footer.newsletterText}
              </p>
              <NewsletterForm dark className="mt-3" />
            </div>
          </section>
        </div>

        <p className="mt-10 border-t border-white/15 pt-6 text-center text-xs leading-6 text-footer-text/75">
          {t.common.registrationNo} {site.registrationNo}
          <span className="mx-2 text-gold" aria-hidden>·</span>
          {t.common.panNo} {site.panNo}
          <span className="mx-2 text-gold" aria-hidden>·</span>
          {t.common.cooperativeCode} {site.cooperativeCode}
        </p>

        <div className="mt-6 flex flex-col gap-3 border-t border-white/20 pt-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-footer-text/90">
            © {year} {site.name[lang]}
          </p>
          <nav
            className="flex flex-wrap items-center gap-x-4 gap-y-2"
            aria-label={lang === "ne" ? "फुटर लिङ्कहरू" : "Footer links"}
          >
            <Link href="/faq" className="min-h-11 py-3 text-footer-text/90 transition hover:text-gold focus-visible:outline-white">
              {t.topbar.faqs}
            </Link>
            <Link href="/survey" className="min-h-11 py-3 text-footer-text/90 transition hover:text-gold focus-visible:outline-white">
              {t.footer.surveyGrievance}
            </Link>
            <Link href="/important-links" className="min-h-11 py-3 text-footer-text/90 transition hover:text-gold focus-visible:outline-white">
              {t.footer.importantLinks}
            </Link>
            <a
              href="#top"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/30 px-3 text-footer-text transition hover:border-gold hover:text-gold focus-visible:outline-white"
            >
              {t.footer.backToTop}
              <ArrowUp className="size-3.5" aria-hidden />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
