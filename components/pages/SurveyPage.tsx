"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, MessageSquareWarning, Send } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PageHero } from "@/components/ui/PageHero";
import { cn, validateEmail } from "@/lib/utils";

type SurveyType = "survey" | "grievance";
type Errors = Partial<Record<"subject" | "message" | "consent" | "email", string>>;

export function SurveyPage() {
  const { t } = useLanguage();
  const [type, setType] = useState<SurveyType>("survey");
  const [values, setValues] = useState({
    membershipNo: "",
    category: "service",
    subject: "",
    message: "",
    email: "",
    consent: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [success, setSuccess] = useState(false);

  const categories = t.pages.survey.categories;
  const categoryKeys = ["service", "branch", "digital", "staff", "other"] as const;

  function update<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (!values.subject.trim()) next.subject = t.common.requiredField;
    if (!values.message.trim()) next.message = t.common.requiredField;
    if (values.email && !validateEmail(values.email)) next.email = t.forms.invalidEmail;
    if (!values.consent) next.consent = t.common.consentRequired;
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSuccess(true);
  }

  return (
    <>
      <PageHero
        eyebrow={t.topbar.surveyGrievance}
        title={t.pages.survey.title}
        subtitle={t.pages.survey.subtitle}
        crumbs={[{ label: t.pages.survey.title }]}
      />

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="card p-6 sm:p-8" data-reveal>
              {success ? (
                <div
                  className="flex items-start gap-3 rounded-xl border border-grow/30 bg-grow-tint px-4 py-4 text-sm text-grow-ink"
                  role="status"
                  aria-live="polite"
                >
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <div>
                    <p className="font-semibold">{t.pages.survey.success}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSuccess(false);
                        setValues({
                          membershipNo: "",
                          category: "service",
                          subject: "",
                          message: "",
                          email: "",
                          consent: false,
                        });
                      }}
                      className="mt-2 text-xs underline underline-offset-4"
                    >
                      {t.common.reset}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-5" noValidate>
                  <fieldset>
                    <legend className="field-label">{t.pages.survey.type}</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(
                        [
                          { key: "survey" as const, label: t.pages.survey.typeSurvey },
                          { key: "grievance" as const, label: t.pages.survey.typeGrievance },
                        ]
                      ).map((option) => (
                        <label
                          key={option.key}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition",
                            type === option.key
                              ? "border-brand bg-brand-tint text-brand-ink"
                              : "border-line bg-surface text-body hover:bg-alt",
                          )}
                        >
                          <input
                            type="radio"
                            name="survey-type"
                            value={option.key}
                            checked={type === option.key}
                            onChange={() => setType(option.key)}
                            className="size-4 border-line text-brand focus:ring-brand"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="survey-membership" className="field-label">
                        {t.pages.survey.membershipNo}
                      </label>
                      <input
                        id="survey-membership"
                        className="field"
                        value={values.membershipNo}
                        onChange={(event) => update("membershipNo", event.target.value)}
                        placeholder={t.forms.membershipPlaceholder}
                      />
                      <p className="mt-1.5 text-[11px] text-muted">
                        {t.pages.survey.membershipHint}
                      </p>
                    </div>
                    <div>
                      <label htmlFor="survey-category" className="field-label">
                        {t.pages.survey.category}
                      </label>
                      <select
                        id="survey-category"
                        className="field"
                        value={values.category}
                        onChange={(event) => update("category", event.target.value)}
                      >
                        {categoryKeys.map((key) => (
                          <option key={key} value={key}>
                            {categories[key]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="survey-email" className="field-label">
                      {t.pages.contact.email}
                    </label>
                    <input
                      id="survey-email"
                      type="email"
                      className="field"
                      value={values.email}
                      onChange={(event) => update("email", event.target.value)}
                      placeholder={t.forms.emailPlaceholder}
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "survey-email-error" : undefined}
                    />
                    {errors.email ? (
                      <p id="survey-email-error" className="mt-1.5 text-xs text-danger" role="alert">
                        {errors.email}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label htmlFor="survey-subject" className="field-label">
                      {t.pages.survey.subject} <span className="text-danger">*</span>
                    </label>
                    <input
                      id="survey-subject"
                      className="field"
                      value={values.subject}
                      onChange={(event) => update("subject", event.target.value)}
                      placeholder={t.forms.subjectPlaceholder}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? "survey-subject-error" : undefined}
                    />
                    {errors.subject ? (
                      <p id="survey-subject-error" className="mt-1.5 text-xs text-danger" role="alert">
                        {errors.subject}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label htmlFor="survey-message" className="field-label">
                      {t.pages.survey.message} <span className="text-danger">*</span>
                    </label>
                    <textarea
                      id="survey-message"
                      rows={5}
                      className="field min-h-32 resize-y"
                      value={values.message}
                      onChange={(event) => update("message", event.target.value)}
                      placeholder={t.pages.survey.messagePlaceholder}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? "survey-message-error" : undefined}
                    />
                    {errors.message ? (
                      <p id="survey-message-error" className="mt-1.5 text-xs text-danger" role="alert">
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
                        aria-describedby={errors.consent ? "survey-consent-error" : undefined}
                      />
                      {t.pages.survey.consent}
                    </label>
                    {errors.consent ? (
                      <p id="survey-consent-error" className="mt-1.5 text-xs text-danger" role="alert">
                        {errors.consent}
                      </p>
                    ) : null}
                  </div>

                  <button type="submit" className="btn-solid">
                    {type === "survey"
                      ? t.pages.survey.submitSurvey
                      : t.pages.survey.submitGrievance}
                    <Send className="size-4" aria-hidden />
                  </button>
                  <p className="text-xs leading-5 text-muted">{t.pages.survey.privacy}</p>
                </form>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="card p-6">
              <span className="icon-tile">
                <MessageSquareWarning className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-semibold">{t.pages.survey.title}</h2>
              <p className="mt-2 text-sm leading-6 text-body">{t.pages.survey.intro}</p>
              <p className="mt-4 rounded-xl bg-alt px-4 py-3 text-xs leading-5 text-muted">
                {t.pages.survey.privacy}
              </p>
              <Link href="/faq" className="btn-secondary mt-4 w-full">
                {t.topbar.faqs}
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
