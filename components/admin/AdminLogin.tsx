"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { extras } from "@/lib/translations";

export function AdminLogin({
  configured,
  purpose = "vendors",
}: {
  configured: boolean;
  purpose?: "website" | "vendors";
}) {
  const { lang } = useLanguage();
  const x = extras[lang].admin;
  const title = purpose === "website" ? x.websiteTitle : x.title;
  const subtitle = purpose === "website" ? x.websiteSubtitle : x.subtitle;
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        setError(x.invalid);
        setBusy(false);
        return;
      }
      router.refresh();
    } catch {
      setError(x.invalid);
      setBusy(false);
    }
  }

  return (
    <section className="section">
      <div className="container-page flex justify-center">
        <div className="w-full max-w-md">
          <div className="card p-6 sm:p-8">
            <span className="icon-tile">
              <LockKeyhole className="size-5" aria-hidden />
            </span>
            <h1 className="mt-4 text-2xl font-semibold">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-body">{subtitle}</p>

            {!configured ? (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-heading">
                <ShieldAlert className="mt-0.5 size-4 shrink-0 text-gold-hover" aria-hidden />
                <p>{x.notConfigured}</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="admin-username" className="field-label">
                    {x.username}
                  </label>
                  <input
                    id="admin-username"
                    className="field"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="field-label">
                    {x.password}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    className="field"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>

                {error ? (
                  <p className="text-sm text-danger" role="alert">
                    {error}
                  </p>
                ) : null}

                <button type="submit" className="btn-solid w-full" disabled={busy}>
                  {x.signIn}
                </button>
              </form>
            )}

            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {x.back}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
