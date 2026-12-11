"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  HelpCircle,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { Logo } from "@/components/ui/Logo";
import { hasRealValue } from "@/site.config";
import { cn } from "@/lib/utils";

type NavLink = { label: string; href: string };
type NavGroup = { title: string; links: NavLink[] };

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const navItemBase =
  "relative inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-1.5 py-2 text-[11px] font-medium transition-colors duration-200 after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300 after:content-[''] hover:text-brand-ink hover:after:scale-x-100 xl:px-2 xl:text-xs xl:after:inset-x-2 2xl:px-2.5 2xl:text-[13px] 2xl:after:inset-x-2.5";

function navItemClass(active?: boolean) {
  return cn(navItemBase, active ? "text-brand-ink after:scale-x-100" : "text-body");
}

export function Header() {
  const { t, lang, setLang } = useLanguage();
  const { content } = useSiteContent();
  const site = content.site;
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setOpenGroup(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const menu = menuRef.current;
    const menuButton = menuButtonRef.current;
    const focusable = menu?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusable?.[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      menuButton?.focus();
    };
  }, [open]);

  const aboutGroups: NavGroup[] = [
    {
      title: t.nav.about,
      links: [
        { label: t.nav.aboutUs, href: "/about" },
        { label: t.nav.chairman, href: "/about/chairman-message" },
      ],
    },
    {
      title: t.nav.board,
      links: [
        { label: t.nav.board, href: "/about/board-of-directors" },
        { label: t.nav.management, href: "/about/management" },
        { label: t.nav.serviceCenterHeads, href: "/about/service-center-heads" },
      ],
    },
  ];

  const serviceLinks: NavLink[] = [
    { label: t.nav.savings, href: "/services/saving-schemes" },
    { label: t.nav.termDeposit, href: "/services/term-deposit" },
    { label: t.nav.loans, href: "/services/loans" },
    { label: t.nav.rates, href: "/rates" },
    { label: t.nav.onlineService, href: "/services/online-service" },
  ];

  const newsLinks: NavLink[] = [
    { label: t.nav.notice, href: "/news/notices" },
    { label: t.nav.activities, href: "/news/activities" },
    { label: t.nav.events, href: "/news/events" },
  ];

  const directLinks: NavLink[] = [
    { label: t.nav.serviceCenters, href: "/service-centers" },
    { label: t.nav.gallery, href: "/gallery" },
    { label: t.nav.contact, href: "/contact" },
  ];

  const allAboutHrefs = aboutGroups.flatMap((group) =>
    group.links.map((link) => link.href.split("#")[0]),
  );

  const aboutActive = allAboutHrefs.some((href) => isActive(pathname, href));
  const servicesActive = serviceLinks.some((link) =>
    isActive(pathname, link.href),
  );
  const newsActive = newsLinks.some((link) => isActive(pathname, link.href));

  const phoneIsReal = hasRealValue(site.contact.phone);
  const emailIsReal = hasRealValue(site.contact.email);

  return (
    <header className="sticky top-0 z-40">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2 focus:text-onaccent"
      >
        Skip to main content
      </a>

      {/* Unified header: brand + navigation + FAQ's/language all on one line */}
      <div
        className={cn(
          "relative z-40 border-b border-line/70 bg-surface/95 backdrop-blur transition-shadow duration-300 supports-[backdrop-filter]:bg-surface/85",
          scrolled && "shadow-header",
        )}
      >
        <div className="container-page flex items-center gap-3 py-2.5">
          <Logo />

          <nav
            className="ml-1 hidden min-w-0 flex-1 flex-wrap items-center lg:flex"
            aria-label="Main navigation"
          >
            <div className="animate-nav-in flex flex-wrap items-center gap-0">
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={navItemClass(pathname === "/")}
            >
              {t.nav.home}
            </Link>

            <Dropdown label={t.nav.about} active={aboutActive} width="medium">
              <div className="grid grid-cols-2 gap-4 p-3">
                {aboutGroups.map((group) => (
                  <div key={group.title}>
                    <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                      {group.title}
                    </p>
                    <ul className="space-y-0.5">
                      {group.links.map((link) => (
                        <li key={`${group.title}-${link.href}`}>
                          <Link
                            href={link.href}
                            className={cn(
                              "block rounded-lg px-3 py-2 text-sm transition hover:bg-brand-tint hover:text-brand-ink",
                              isActive(pathname, link.href.split("#")[0])
                                ? "bg-brand-tint/70 font-medium text-brand-ink"
                                : "text-body",
                            )}
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Dropdown>

            <Dropdown
              label={t.nav.services}
              active={servicesActive}
              width="normal"
            >
              <ul className="p-2">
                {serviceLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "block rounded-lg px-3 py-2.5 text-sm transition hover:bg-brand-tint hover:text-brand-ink",
                        isActive(pathname, link.href)
                          ? "bg-brand-tint/70 font-medium text-brand-ink"
                          : "text-body",
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Dropdown>

            <Dropdown label={t.nav.news} active={newsActive} width="normal">
              <ul className="p-2">
                {newsLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "block rounded-lg px-3 py-2.5 text-sm transition hover:bg-brand-tint hover:text-brand-ink",
                        isActive(pathname, link.href)
                          ? "bg-brand-tint/70 font-medium text-brand-ink"
                          : "text-body",
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Dropdown>

            {directLinks
              .filter((link) => link.href !== "/contact")
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={
                    isActive(pathname, link.href) ? "page" : undefined
                  }
                  className={navItemClass(isActive(pathname, link.href))}
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href="/contact"
                aria-current={
                  isActive(pathname, "/contact") ? "page" : undefined
                }
                className="ml-1 inline-flex items-center whitespace-nowrap rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-brand-hover 2xl:px-4 2xl:text-[13px]"
              >
                {t.nav.contact}
              </Link>
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Link
              href="/faq"
              aria-label={t.topbar.faqs}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-body transition hover:bg-brand-tint hover:text-brand-ink"
            >
              <HelpCircle className="size-4 text-brand-ink" aria-hidden />
              <span className="hidden 2xl:inline">{t.topbar.faqs}</span>
            </Link>

            <span className="h-4 w-px bg-line" aria-hidden />

            <div
              className="flex items-center gap-1"
              role="group"
              aria-label={t.common.language}
            >
              <Globe className="size-3.5 text-brand-ink" aria-hidden />
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={cn(
                  "min-h-8 min-w-8 rounded-full px-2 text-xs font-semibold transition",
                  lang === "en"
                    ? "bg-brand-tint text-brand-ink"
                    : "text-muted hover:text-brand-ink",
                )}
              >
                EN
              </button>
              <span className="text-muted/50" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={() => setLang("ne")}
                aria-pressed={lang === "ne"}
                className={cn(
                  "min-h-8 rounded-full px-2 text-xs font-semibold transition",
                  lang === "ne"
                    ? "bg-brand-tint text-brand-ink"
                    : "text-muted hover:text-brand-ink",
                )}
              >
                नेपाली
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOpen(true)}
              ref={menuButtonRef}
              className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-card text-heading transition hover:bg-alt lg:hidden"
              aria-label={t.nav.openMenu}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-heading/50 backdrop-blur-sm"
            aria-label={t.nav.closeMenu}
            onClick={() => setOpen(false)}
          />
          <div
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.menu}
            className="absolute inset-y-0 right-0 flex w-[min(90vw,400px)] flex-col bg-surface pb-[env(safe-area-inset-bottom)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <Logo compact />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex size-10 items-center justify-center rounded-xl border border-line text-heading hover:bg-alt"
                aria-label={t.nav.closeMenu}
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <Link
                href="/"
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium",
                  pathname === "/"
                    ? "bg-brand-tint text-brand-ink"
                    : "text-body hover:bg-alt",
                )}
              >
                {t.nav.home}
                <ChevronRight className="size-4" />
              </Link>

              <MobileGroup
                id="about"
                label={t.nav.about}
                open={openGroup === "about"}
                onToggle={() =>
                  setOpenGroup(openGroup === "about" ? null : "about")
                }
              >
                {aboutGroups.map((group) => (
                  <div key={group.title} className="mb-2">
                    <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                      {group.title}
                    </p>
                    {group.links.map((link) => (
                      <Link
                        key={`${group.title}-${link.href}`}
                        href={link.href}
                        className="block rounded-lg px-3 py-2 text-sm text-body hover:bg-brand-tint hover:text-brand-ink"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                ))}
              </MobileGroup>

              <MobileGroup
                id="services"
                label={t.nav.services}
                open={openGroup === "services"}
                onToggle={() =>
                  setOpenGroup(openGroup === "services" ? null : "services")
                }
              >
                {serviceLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block rounded-lg px-3 py-2 text-sm text-body hover:bg-brand-tint hover:text-brand-ink"
                  >
                    {link.label}
                  </Link>
                ))}
              </MobileGroup>

              <MobileGroup
                id="news"
                label={t.nav.news}
                open={openGroup === "news"}
                onToggle={() =>
                  setOpenGroup(openGroup === "news" ? null : "news")
                }
              >
                {newsLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block rounded-lg px-3 py-2 text-sm text-body hover:bg-brand-tint hover:text-brand-ink"
                  >
                    {link.label}
                  </Link>
                ))}
              </MobileGroup>

              {directLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium",
                    isActive(pathname, link.href)
                      ? "bg-brand-tint text-brand-ink"
                      : "text-body hover:bg-alt",
                  )}
                >
                  {link.label}
                  <ChevronRight className="size-4" />
                </Link>
              ))}

              <div className="mt-5 rounded-2xl border border-line bg-alt p-4 text-xs text-body">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                  <span>{t.footer.addressLine}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Phone className="size-4 shrink-0 text-brand-ink" />
                  {phoneIsReal ? (
                    <a
                      href={`tel:${site.contact.phone.replace(/[^\d+]/g, "")}`}
                      className="hover:text-brand-ink hover:underline"
                    >
                      {site.contact.phone}
                    </a>
                  ) : (
                    <span title={t.topbar.placeholderHint}>
                      {site.contact.phone}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Mail className="size-4 shrink-0 text-brand-ink" />
                  {emailIsReal ? (
                    <a
                      href={`mailto:${site.contact.email}`}
                      className="break-all hover:text-brand-ink hover:underline"
                    >
                      {site.contact.email}
                    </a>
                  ) : (
                    <span title={t.topbar.placeholderHint}>
                      {site.contact.email}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-brand-ink" />
                  <span>{site.contact.officeHours[lang]}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-line p-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition",
                    lang === "en"
                      ? "border-brand bg-brand-tint text-brand-ink"
                      : "border-line text-body hover:bg-alt",
                  )}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang("ne")}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition",
                    lang === "ne"
                      ? "border-brand bg-brand-tint text-brand-ink"
                      : "border-line text-body hover:bg-alt",
                  )}
                >
                  नेपाली
                </button>
              </div>
              <Link
                href="/survey"
                className="mt-2 flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-ink hover:bg-brand-tint"
              >
                {t.topbar.surveyGrievance}
                <ChevronRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function Dropdown({
  label,
  active,
  width,
  children,
}: {
  label: string;
  active?: boolean;
  width: "normal" | "medium" | "wide";
  children: React.ReactNode;
}) {
  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="true"
        className={navItemClass(active)}
      >
        {label}
        <ChevronDown className="size-3.5 transition-transform duration-200 group-hover:rotate-180" />
      </button>
      <div className="invisible absolute left-0 top-full z-50 translate-y-1 pt-3 opacity-0 transition-all duration-200 ease-out group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-line bg-card shadow-lift",
            width === "wide"
              ? "w-[700px]"
              : width === "medium"
                ? "w-[460px]"
                : "w-64",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function MobileGroup({
  id,
  label,
  open,
  onToggle,
  children,
}: {
  id: string;
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-line/70 py-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`mobile-group-${id}`}
        className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-body hover:bg-alt"
      >
        {label}
        <ChevronDown
          className={cn(
            "size-4 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div id={`mobile-group-${id}`} className="pb-2">
          {children}
        </div>
      ) : null}
    </div>
  );
}
