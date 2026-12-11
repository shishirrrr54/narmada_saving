"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  FileWarning,
  LogOut,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { extras } from "@/lib/translations";
import type { VendorSubmission } from "@/lib/vendor-store";
import { formatDate } from "@/lib/utils";

export function AdminSubmissions({
  submissions,
}: {
  submissions: VendorSubmission[];
}) {
  const { t, lang } = useLanguage();
  const x = extras[lang].admin;
  const v = extras[lang].vendor;
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">{x.title}</h1>
            <p className="mt-1.5 text-sm text-body">{x.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className="btn-secondary">
              <ArrowLeft className="size-4" aria-hidden />
              {x.back}
            </Link>
            <button type="button" onClick={signOut} className="btn-solid" disabled={busy}>
              <LogOut className="size-4" aria-hidden />
              {x.signOut}
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs font-medium text-muted">
          {submissions.length} {x.title.toLowerCase()}
        </p>

        {submissions.length === 0 ? (
          <div className="card mt-6 flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand-ink">
              <FileWarning className="size-6" aria-hidden />
            </span>
            <p className="mt-4 text-sm text-body">{x.empty}</p>
          </div>
        ) : (
          <ul className="mt-6 space-y-4">
            {submissions.map((submission) => (
              <li key={submission.reference} className="card p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-ink">
                      {x.reference}: {submission.reference}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold">
                      {submission.businessName}
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      {x.submitted}: {formatDate(submission.submittedAt.slice(0, 10), lang)}
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-alt px-3 py-1 text-xs font-medium text-body">
                    {v.categories[
                      submission.category as keyof typeof v.categories
                    ] ?? submission.category}
                  </span>
                </div>

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <Phone className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        {x.contact}
                      </dt>
                      <dd className="text-body">
                        {submission.contactPerson} · {submission.phone}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Mail className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        {x.panVat}
                      </dt>
                      <dd className="break-all text-body">
                        {submission.email} · {submission.panVat}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 sm:col-span-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                        {x.address}
                      </dt>
                      <dd className="text-body">{submission.address}</dd>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      {x.experience}
                    </dt>
                    <dd className="mt-0.5 whitespace-pre-line text-body">
                      {submission.experience}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-line pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                    {x.files}
                  </p>
                  {submission.files.length === 0 ? (
                    <p className="mt-1 text-sm text-muted">{x.noFile}</p>
                  ) : (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {submission.files.map((file) => (
                        <li key={`${submission.reference}-${file.field}`}>
                          <a
                            href={`/api/admin/vendors/files/${submission.reference}/${file.storedName}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-alt px-3 py-1.5 text-xs font-medium text-body transition hover:border-brand/40 hover:text-brand-ink"
                          >
                            <Download className="size-3.5" aria-hidden />
                            {file.field}
                            <span className="text-muted">
                              · {Math.max(1, Math.round(file.size / 1024))} KB
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-6 text-xs text-muted">
          {t.footer.copyright}
        </p>
      </div>
    </section>
  );
}
