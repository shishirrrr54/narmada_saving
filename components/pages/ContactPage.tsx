"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  UserRound,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";
import { hasRealValue } from "@/site.config";
import { validateEmail } from "@/lib/utils";

type Errors = Partial<Record<"name" | "email" | "message" | "consent", string>>;

export function ContactPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const site = content.site;
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    consent: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submissionState, setSubmissionState] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [submissionMessage, setSubmissionMessage] = useState("");

  function update<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
    if (submissionState !== "sending") {
      setSubmissionState("idle");
      setSubmissionMessage("");
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (!values.name.trim()) next.name = t.common.requiredField;
    if (!validateEmail(values.email)) next.email = t.forms.invalidEmail;
    if (!values.message.trim()) next.message = t.common.requiredField;
    if (!values.consent) next.consent = t.common.consentRequired;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmissionState("sending");
    setSubmissionMessage("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (response.status === 429) {
        setSubmissionState("error");
        setSubmissionMessage(t.pages.contact.rateLimited);
        return;
      }
      if (response.status === 503) {
        const result = await response.json().catch(() => null) as
          | { code?: string }
          | null;
        setSubmissionState("error");
        setSubmissionMessage(
          result?.code === "storageNotConfigured"
            ? t.pages.contact.submitNotConfigured
            : t.pages.contact.submitUnavailable,
        );
        return;
      }
      if (!response.ok) {
        const result = await response.json().catch(() => null) as
          | { code?: string; fieldErrors?: Partial<Record<keyof Errors, string>> }
          | null;
        if (result?.fieldErrors) {
          setErrors((current) => ({
            ...current,
            name: result.fieldErrors?.name === "required" ? t.common.requiredField : current.name,
            email: result.fieldErrors?.email ? t.forms.invalidEmail : current.email,
            message: result.fieldErrors?.message === "required" ? t.common.requiredField : current.message,
            consent: result.fieldErrors?.consent ? t.common.consentRequired : current.consent,
          }));
        }
        setSubmissionState("error");
        setSubmissionMessage(
          result?.code === "spam"
            ? t.pages.contact.invalidForm
            : t.pages.contact.submitError,
        );
        return;
      }

      setValues({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        consent: false,
      });
      setSubmissionState("success");
      setSubmissionMessage(t.pages.contact.submitSuccess);
    } catch {
      setSubmissionState("error");
      setSubmissionMessage(t.pages.contact.submitError);
    }
  }

  const phoneIsReal = hasRealValue(site.contact.phone);
  const emailIsReal = hasRealValue(site.contact.email);
  const phoneHref = `tel:${site.contact.phone.replace(/[^\d+]/g, "")}`;
  const emailHref = `mailto:${site.contact.email}`;

  return (
    <>
      <PageHero
        eyebrow={t.nav.contact}
        title={t.pages.contact.title}
        subtitle={t.pages.contact.subtitle}
        crumbs={[{ label: t.nav.contact }]}
      />

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="card p-6 sm:p-8" data-reveal>
              <h2 className="text-2xl font-semibold">{t.pages.contact.formTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-body">{t.pages.contact.formText}</p>

              <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="field-label">
                        {t.pages.contact.name} <span className="text-danger">*</span>
                      </label>
                      <input
                        id="contact-name"
                        className="field"
                        value={values.name}
                        onChange={(event) => update("name", event.target.value)}
                        placeholder={t.forms.namePlaceholder}
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "contact-name-error" : undefined}
                      />
                      {errors.name ? (
                        <p id="contact-name-error" className="mt-1.5 text-xs text-danger" role="alert">
                          {errors.name}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="field-label">
                        {t.pages.contact.email} <span className="text-danger">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        className="field"
                        value={values.email}
                        onChange={(event) => update("email", event.target.value)}
                        placeholder={t.forms.emailPlaceholder}
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "contact-email-error" : undefined}
                      />
                      {errors.email ? (
                        <p id="contact-email-error" className="mt-1.5 text-xs text-danger" role="alert">
                          {errors.email}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="field-label">
                        {t.pages.contact.phone}
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        className="field"
                        value={values.phone}
                        onChange={(event) => update("phone", event.target.value)}
                        placeholder={t.forms.phonePlaceholder}
                        autoComplete="tel"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-subject" className="field-label">
                        {t.pages.contact.subject}
                      </label>
                      <input
                        id="contact-subject"
                        className="field"
                        value={values.subject}
                        onChange={(event) => update("subject", event.target.value)}
                        placeholder={t.forms.subjectPlaceholder}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="field-label">
                      {t.pages.contact.message} <span className="text-danger">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      className="field min-h-32 resize-y"
                      value={values.message}
                      onChange={(event) => update("message", event.target.value)}
                      placeholder={t.pages.contact.messagePlaceholder}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? "contact-message-error" : undefined}
                    />
                    {errors.message ? (
                      <p id="contact-message-error" className="mt-1.5 text-xs text-danger" role="alert">
                        {errors.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label className="flex items-start gap-2 text-xs leading-5 text-body">
                      <input
                        type="checkbox"
                        checked={values.consent}
                        onChange={(event) => update("consent", event.target.checked)}
                        className="mt-0.5 size-4 rounded border-line text-brand focus:ring-brand"
                        aria-invalid={Boolean(errors.consent)}
                        aria-describedby={errors.consent ? "contact-consent-error" : undefined}
                      />
                      {t.forms.consent}
                    </label>
                    {errors.consent ? (
                      <p id="contact-consent-error" className="mt-1.5 text-xs text-danger" role="alert">
                        {errors.consent}
                      </p>
                    ) : null}
                  </div>

                  {submissionMessage ? (
                    <div
                      className={
                        submissionState === "error"
                          ? "rounded-xl border border-danger/20 bg-danger/5 p-4 text-danger"
                          : "rounded-xl border border-grow/20 bg-grow-tint p-4 text-grow-ink"
                      }
                      role={submissionState === "error" ? "alert" : "status"}
                      aria-live="polite"
                    >
                      <div className="flex items-start gap-2.5">
                        {submissionState === "success" ? (
                          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
                        ) : (
                          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
                        )}
                        <div>
                          <p className="text-sm font-semibold">{submissionMessage}</p>
                          {submissionState === "error" ? (
                            <p className="mt-1 text-xs leading-5 text-body">
                              {phoneIsReal ? (
                                <a href={phoneHref} className="font-semibold text-brand-ink hover:underline">
                                  {site.contact.phone}
                                </a>
                              ) : null}
                              {phoneIsReal && emailIsReal ? " · " : null}
                              {emailIsReal ? (
                                <a href={emailHref} className="break-all font-semibold text-brand-ink hover:underline">
                                  {site.contact.email}
                                </a>
                              ) : null}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    className="btn-solid"
                    disabled={submissionState === "sending"}
                    aria-busy={submissionState === "sending"}
                  >
                    {submissionState === "sending"
                      ? t.pages.contact.sending
                      : t.common.sendMessage}
                    {submissionState === "sending" ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                    ) : (
                      <Send className="size-4" aria-hidden />
                    )}
                  </button>
              </form>
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-5">
            <div className="card p-6" data-reveal data-reveal-delay="1">
              <h2 className="text-xl font-semibold">{t.pages.contact.infoTitle}</h2>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
                    <MapPin className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      {t.pages.contact.headOffice}
                    </p>
                    <p className="mt-0.5 text-body">{site.address[lang]}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
                    <UserRound className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      {t.pages.contact.contactPerson}
                    </p>
                    <p className="mt-0.5 text-body">{site.contact.person}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
                    <Phone className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      {t.common.phone}
                    </p>
                    {phoneIsReal ? (
                      <a
                        href={phoneHref}
                        className="mt-0.5 block text-body hover:text-brand-ink hover:underline"
                      >
                        {site.contact.phone}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-body" title={t.topbar.placeholderHint}>
                        {site.contact.phone}
                      </p>
                    )}
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
                    <Mail className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      {t.common.email}
                    </p>
                    {emailIsReal ? (
                      <a
                        href={emailHref}
                        className="mt-0.5 block break-all text-body hover:text-brand-ink hover:underline"
                      >
                        {site.contact.email}
                      </a>
                    ) : (
                      <p className="mt-0.5 break-all text-body" title={t.topbar.placeholderHint}>
                        {site.contact.email}
                      </p>
                    )}
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand-ink">
                    <Clock className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      {t.common.officeHours}
                    </p>
                    <p className="mt-0.5 text-body">{site.contact.officeHours[lang]}</p>
                  </div>
                </li>
              </ul>

              <a
                href={site.map.link}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-secondary mt-5 w-full"
              >
                {t.common.getDirections}
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </div>

            <div className="rounded-2xl border border-grow/25 bg-grow-tint/60 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-grow-ink">
                {t.pages.contact.registrationTitle}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-heading">
                {t.common.registrationNo} {site.registrationNo} · {t.common.panNo}{" "}
                {site.panNo} · {t.common.cooperativeCode} {site.cooperativeCode}
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section-tight border-y border-line bg-alt/60">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-2xl font-semibold">{t.pages.contact.mapTitle}</h2>
              <p className="mt-3 text-sm leading-7 text-body">{site.address[lang]}</p>
              <a
                href={site.map.link}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline"
              >
                {t.common.viewOnMap}
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </div>
            <div className="lg:col-span-8">
              <div className="overflow-hidden rounded-card border border-line shadow-card">
                <iframe
                  title={t.pages.contact.mapTitle}
                  src={site.map.embed}
                  className="h-[380px] w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
