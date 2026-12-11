"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileUp,
  Send,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PageHero } from "@/components/ui/PageHero";
import { extras } from "@/lib/translations";

const CATEGORY_KEYS = [
  "goods",
  "furniture",
  "it",
  "construction",
  "printing",
  "transport",
  "services",
  "other",
] as const;

type FileField = "registrationCert" | "panCert" | "companyProfile";

const FILE_FIELDS: FileField[] = [
  "registrationCert",
  "panCert",
  "companyProfile",
];

type Values = {
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  panVat: string;
  address: string;
  category: string;
  experience: string;
  consent: boolean;
  website: string;
};

const EMPTY_VALUES: Values = {
  businessName: "",
  contactPerson: "",
  phone: "",
  email: "",
  panVat: "",
  address: "",
  category: "",
  experience: "",
  consent: false,
  website: "",
};

type FileState = Record<FileField, File | null>;

const EMPTY_FILES: FileState = {
  registrationCert: null,
  panCert: null,
  companyProfile: null,
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,19}$/;
const PAN_RE = /^\d{9}$/;
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/jpg"];

function isAcceptedFile(file: File) {
  return ACCEPTED_TYPES.includes(file.type) && file.size <= MAX_FILE_BYTES;
}

export function VendorEnlistmentPage() {
  const { t, lang } = useLanguage();
  const v = extras[lang].vendor;

  const [values, setValues] = useState<Values>(EMPTY_VALUES);
  const [files, setFiles] = useState<FileState>(EMPTY_FILES);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [fileErrors, setFileErrors] = useState<Partial<Record<FileField, string>>>(
    {},
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function setFile(field: FileField, file: File | null) {
    setFiles((current) => ({ ...current, [field]: file }));
    setFileErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const nextErrors: Partial<Record<keyof Values, string>> = {};
    const nextFileErrors: Partial<Record<FileField, string>> = {};

    if (!values.businessName.trim()) nextErrors.businessName = v.required;
    if (!values.contactPerson.trim()) nextErrors.contactPerson = v.required;
    if (!PHONE_RE.test(values.phone.trim())) nextErrors.phone = v.invalidPhone;
    if (!EMAIL_RE.test(values.email.trim())) nextErrors.email = v.invalidEmail;
    if (!PAN_RE.test(values.panVat.replace(/[\s-]/g, ""))) {
      nextErrors.panVat = v.invalidPan;
    }
    if (!values.address.trim()) nextErrors.address = v.required;
    if (!CATEGORY_KEYS.includes(values.category as (typeof CATEGORY_KEYS)[number])) {
      nextErrors.category = v.required;
    }
    if (!values.experience.trim()) nextErrors.experience = v.required;
    if (!values.consent) nextErrors.consent = v.consentError;

    for (const field of FILE_FIELDS) {
      const file = files[field];
      if (!file) nextFileErrors[field] = v.required;
      else if (!isAcceptedFile(file)) nextFileErrors[field] = v.invalidFile;
    }

    setErrors(nextErrors);
    setFileErrors(nextFileErrors);
    return (
      Object.keys(nextErrors).length === 0 &&
      Object.keys(nextFileErrors).length === 0
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setServerError(null);
    if (!validate()) return;

    const form = new FormData();
    form.set("businessName", values.businessName);
    form.set("contactPerson", values.contactPerson);
    form.set("phone", values.phone);
    form.set("email", values.email);
    form.set("panVat", values.panVat);
    form.set("address", values.address);
    form.set("category", values.category);
    form.set("experience", values.experience);
    form.set("website", values.website);
    for (const field of FILE_FIELDS) {
      const file = files[field];
      if (file) form.set(field, file);
    }

    setBusy(true);
    try {
      const response = await fetch("/api/vendors", {
        method: "POST",
        body: form,
      });

      if (response.status === 201) {
        const data = (await response.json()) as { reference?: string };
        setReference(data.reference ?? "");
        return;
      }

      if (response.status === 429) {
        setServerError(v.rateLimited);
        return;
      }

      if (response.status === 400) {
        const data = (await response.json().catch(() => null)) as
          | {
              fieldErrors?: (keyof Values)[];
              fileErrors?: Record<string, string>;
            }
          | null;
        if (data?.fieldErrors || data?.fileErrors) {
          const nextErrors: Partial<Record<keyof Values, string>> = {};
          for (const field of data.fieldErrors ?? []) {
            nextErrors[field] = v.required;
          }
          setErrors(nextErrors);
          setFileErrors(
            (data.fileErrors ?? {}) as Partial<Record<FileField, string>>,
          );
          if (
            Object.keys(nextErrors).length === 0 &&
            Object.keys(data.fileErrors ?? {}).length === 0
          ) {
            setServerError(v.error);
          }
          return;
        }
      }

      setServerError(v.error);
    } catch {
      setServerError(v.error);
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setValues(EMPTY_VALUES);
    setFiles(EMPTY_FILES);
    setErrors({});
    setFileErrors({});
    setServerError(null);
    setReference(null);
  }

  function errorText(key: keyof Values) {
    return errors[key] ? (
      <p id={`vendor-${key}-error`} className="mt-1.5 text-xs text-danger" role="alert">
        {errors[key]}
      </p>
    ) : null;
  }

  function inputProps(key: keyof Values) {
    return {
      id: `vendor-${key}`,
      className: "field",
      value: values[key] as string,
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
      ) => update(key, event.target.value as Values[typeof key]),
      "aria-invalid": Boolean(errors[key]),
      "aria-describedby": errors[key] ? `vendor-${key}-error` : undefined,
    };
  }

  return (
    <>
      <PageHero
        eyebrow={t.home.tools.items.vendor}
        title={t.pages.vendor.title}
        subtitle={t.pages.vendor.subtitle}
        crumbs={[{ label: t.pages.vendor.title }]}
      />

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="card p-6 sm:p-8" data-reveal>
              <p className="text-[15px] leading-8 text-body">{v.intro}</p>

              {reference !== null ? (
                <div
                  className="mt-6 rounded-xl border border-grow/30 bg-grow-tint px-4 py-5 text-sm text-grow-ink"
                  role="status"
                  aria-live="polite"
                >
                  <p className="flex items-center gap-2 text-base font-semibold">
                    <CheckCircle2 className="size-5 shrink-0" aria-hidden />
                    {v.successTitle}
                  </p>
                  <p className="mt-1.5">{v.successText}</p>
                  <p className="mt-3 rounded-lg border border-grow/25 bg-white/60 px-3 py-2 font-mono text-base font-semibold text-heading">
                    {v.reference}: {reference || "—"}
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    className="mt-4 text-xs underline underline-offset-4"
                  >
                    {v.another}
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="mt-6 space-y-5" noValidate>
                  <h2 className="text-xl font-semibold">{v.formTitle}</h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="vendor-businessName" className="field-label">
                        {v.businessName} <span className="text-danger">*</span>
                      </label>
                      <input {...inputProps("businessName")} autoComplete="organization" />
                      {errorText("businessName")}
                    </div>
                    <div>
                      <label htmlFor="vendor-contactPerson" className="field-label">
                        {v.contactPerson} <span className="text-danger">*</span>
                      </label>
                      <input {...inputProps("contactPerson")} autoComplete="name" />
                      {errorText("contactPerson")}
                    </div>
                    <div>
                      <label htmlFor="vendor-phone" className="field-label">
                        {v.phone} <span className="text-danger">*</span>
                      </label>
                      <input {...inputProps("phone")} type="tel" autoComplete="tel" />
                      {errorText("phone")}
                    </div>
                    <div>
                      <label htmlFor="vendor-email" className="field-label">
                        {v.email} <span className="text-danger">*</span>
                      </label>
                      <input {...inputProps("email")} type="email" autoComplete="email" />
                      {errorText("email")}
                    </div>
                    <div>
                      <label htmlFor="vendor-panVat" className="field-label">
                        {v.panVat} <span className="text-danger">*</span>
                      </label>
                      <input
                        {...inputProps("panVat")}
                        inputMode="numeric"
                        placeholder="601234567"
                      />
                      {errorText("panVat")}
                    </div>
                    <div>
                      <label htmlFor="vendor-category" className="field-label">
                        {v.category} <span className="text-danger">*</span>
                      </label>
                      <select {...inputProps("category")}>
                        <option value="">{v.categoryPlaceholder}</option>
                        {CATEGORY_KEYS.map((key) => (
                          <option key={key} value={key}>
                            {v.categories[key]}
                          </option>
                        ))}
                      </select>
                      {errorText("category")}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="vendor-address" className="field-label">
                      {v.address} <span className="text-danger">*</span>
                    </label>
                    <input {...inputProps("address")} autoComplete="street-address" />
                    {errorText("address")}
                  </div>

                  <div>
                    <label htmlFor="vendor-experience" className="field-label">
                      {v.experience} <span className="text-danger">*</span>
                    </label>
                    <textarea
                      {...inputProps("experience")}
                      rows={4}
                      className="field min-h-28 resize-y"
                      placeholder={v.experiencePlaceholder}
                    />
                    {errorText("experience")}
                  </div>

                  {/* Honeypot: hidden from real users, filled by bots. */}
                  <div className="hidden" aria-hidden>
                    <label htmlFor="vendor-website">Website</label>
                    <input
                      id="vendor-website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={(event) => update("website", event.target.value)}
                    />
                  </div>

                  <fieldset className="rounded-xl border border-line bg-alt/50 p-4">
                    <legend className="px-1 text-sm font-semibold">{v.filesTitle}</legend>
                    <p className="text-xs text-muted">{v.fileHint}</p>
                    <div className="mt-3 space-y-3">
                      {FILE_FIELDS.map((field) => {
                        const file = files[field];
                        return (
                          <div key={field}>
                            <label
                              htmlFor={`vendor-${field}`}
                              className="field-label"
                            >
                              {v[field]} <span className="text-danger">*</span>
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                id={`vendor-${field}`}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg"
                                onChange={(event) =>
                                  setFile(field, event.target.files?.[0] ?? null)
                                }
                                aria-invalid={Boolean(fileErrors[field])}
                                aria-describedby={
                                  fileErrors[field]
                                    ? `vendor-${field}-error`
                                    : undefined
                                }
                                className="block w-full max-w-md cursor-pointer rounded-lg border border-line bg-card text-xs text-body file:mr-3 file:cursor-pointer file:rounded-l-lg file:border-0 file:bg-brand-tint file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand-ink"
                              />
                              {file ? (
                                <button
                                  type="button"
                                  onClick={() => setFile(field, null)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1.5 text-xs text-danger hover:bg-danger/5"
                                >
                                  <Trash2 className="size-3.5" aria-hidden />
                                  {v.removeFile}
                                </button>
                              ) : null}
                            </div>
                            {file ? (
                              <p className="mt-1 text-[11px] text-muted">
                                {file.name} ·{" "}
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            ) : null}
                            {fileErrors[field] ? (
                              <p
                                id={`vendor-${field}-error`}
                                className="mt-1.5 text-xs text-danger"
                                role="alert"
                              >
                                {fileErrors[field]}
                              </p>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div>
                    <label className="flex items-start gap-2 text-xs leading-5 text-body">
                      <input
                        type="checkbox"
                        checked={values.consent}
                        onChange={(event) =>
                          update("consent", event.target.checked)
                        }
                        className="mt-0.5 size-4 rounded border-line text-brand focus:ring-brand"
                        aria-invalid={Boolean(errors.consent)}
                        aria-describedby={
                          errors.consent ? "vendor-consent-error" : undefined
                        }
                      />
                      {v.consent}
                    </label>
                    {errors.consent ? (
                      <p
                        id="vendor-consent-error"
                        className="mt-1.5 text-xs text-danger"
                        role="alert"
                      >
                        {errors.consent}
                      </p>
                    ) : null}
                  </div>

                  {serverError ? (
                    <p
                      className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
                      role="alert"
                    >
                      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                      {serverError}
                    </p>
                  ) : null}

                  <button type="submit" className="btn-solid" disabled={busy}>
                    {busy ? v.submitting : v.submit}
                    <Send className="size-4" aria-hidden />
                  </button>
                </form>
              )}
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="card p-6">
              <span className="icon-tile">
                <Building2 className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-semibold">{v.introTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-body">{v.intro}</p>
              <h3 className="mt-5 text-sm font-semibold">{v.eligibilityTitle}</h3>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-body">
                {v.eligibility.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-grow" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted">
                <ClipboardList className="mt-0.5 size-3.5 shrink-0 text-brand-ink" aria-hidden />
                {v.note}
              </p>
              <Link href="/contact" className="btn-secondary mt-5 w-full">
                {t.pages.about.ctaButton}
              </Link>
            </div>

            <div className="rounded-2xl border border-line bg-alt/70 p-5">
              <p className="flex items-start gap-2 text-xs leading-6 text-muted">
                <FileUp className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                {v.fileHint}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
