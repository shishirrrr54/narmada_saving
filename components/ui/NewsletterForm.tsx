"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { cn, validateEmail } from "@/lib/utils";

export function NewsletterForm({
  dark = false,
  className,
}: {
  dark?: boolean;
  className?: string;
}) {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!validateEmail(email)) {
      setError(t.forms.invalidEmail);
      setSuccess(false);
      return;
    }
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Newsletter subscriber",
          email,
          subject: "Newsletter subscription request",
          message: "Please add this email address to the cooperative newsletter.",
          consent: true,
        }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(
          result?.code === "rateLimited"
            ? t.forms.rateLimited
            : t.forms.subscribeError,
        );
      }
      setSuccess(true);
      setEmail("");
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message
          ? cause.message
          : t.forms.subscribeError,
      );
    } finally {
      setBusy(false);
    }
  }

  if (success) {
    return (
      <div
        className={cn(
          "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
          dark
            ? "border-white/20 bg-white/10 text-white"
            : "border-grow/30 bg-grow-tint text-grow-ink",
          className,
        )}
        role="status"
        aria-live="polite"
      >
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">{t.forms.subscribeSuccess}</p>
          <button
            type="button"
            onClick={() => setSuccess(false)}
            className="mt-1 text-xs underline underline-offset-4 opacity-80 hover:opacity-100"
          >
            {t.common.reset}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={cn("w-full", className)} noValidate>
      <label
        htmlFor="newsletter-email"
        className={cn("sr-only", !dark && "sr-only")}
      >
        {t.forms.newsletterEmail}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Mail
            className={cn(
              "pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2",
              "text-muted",
            )}
            aria-hidden
          />
          <input
            id="newsletter-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError("");
            }}
            placeholder={t.footer.emailPlaceholder}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "newsletter-error" : undefined}
            className={cn(
              "min-h-11 w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm transition focus:outline-none focus:ring-4",
              "border-line bg-white text-heading placeholder:text-muted/80 focus:border-brand focus:ring-brand/15",
            )}
            required
            disabled={busy}
          />
        </div>
        <button
          type="submit"
          className="min-h-11 shrink-0 rounded-xl bg-gold px-5 text-sm font-semibold text-onaccent transition hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-60"
          disabled={busy}
        >
          {busy ? "Sending…" : t.footer.subscribe}
        </button>
      </div>
      {error ? (
        <p
          id="newsletter-error"
          className={cn(
            "mt-2 text-xs",
            dark ? "text-red-200" : "text-danger",
          )}
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <p
        className={cn(
          "mt-2 text-[11px]",
          dark ? "text-white/55" : "text-muted",
        )}
      >
        {t.footer.privacy}
      </p>
    </form>
  );
}
