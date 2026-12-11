"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  CalendarDays,
  Info,
  Loader2,
  RefreshCw,
  Search,
  TrendingUp,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import {
  CURRENCY_NAMES_NE,
  type ForexPayload,
} from "@/lib/forex";
import type { ForexRate } from "@/lib/content";
import { extras } from "@/lib/translations";
import { cn, formatLocalISO, formatNPR, formatNumber } from "@/lib/utils";

const NPR = "NPR";

function todayIso() {
  return formatLocalISO(new Date());
}

export function ForexPage({ initial }: { initial: ForexPayload }) {
  const { t, lang } = useLanguage();
  const x = extras[lang];

  const [payload, setPayload] = useState(initial);
  const [date, setDate] = useState(initial.rateDate || todayIso());
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initial.usedFallback ? x.forex.error : null,
  );

  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState(NPR);

  function nameFor(rate: ForexRate) {
    return lang === "ne"
      ? CURRENCY_NAMES_NE[rate.code] ?? rate.name
      : rate.name;
  }

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return payload.rates.filter((rate) => {
      if (!needle) return true;
      const ne = CURRENCY_NAMES_NE[rate.code] ?? "";
      return (
        rate.code.toLowerCase().includes(needle) ||
        rate.name.toLowerCase().includes(needle) ||
        ne.includes(query.trim())
      );
    });
  }, [payload.rates, query]);

  const rateMap = useMemo(
    () => new Map(payload.rates.map((rate) => [rate.code, rate])),
    [payload.rates],
  );

  const currencyOptions = useMemo(
    () =>
      [...payload.rates]
        .sort((a, b) => a.code.localeCompare(b.code))
        .map((rate) => ({ code: rate.code, label: `${rate.code} — ${nameFor(rate)}` })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [payload.rates, lang],
  );

  const conversion = useMemo(() => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 0) return null;

    const source = from === NPR ? null : rateMap.get(from);
    const target = to === NPR ? null : rateMap.get(to);
    if (from !== NPR && !source) return null;
    if (to !== NPR && !target) return null;

    // Buy rate converts foreign currency → NPR; sell rate converts NPR →
    // foreign currency. Both are quoted per `unit`.
    const inNpr =
      from === NPR || !source ? value : (value * source.buy) / source.unit;
    const result =
      to === NPR || !target ? inNpr : (inNpr * target.unit) / target.sell;

    return {
      value,
      result,
      target,
      rate:
        from === NPR || !source
          ? target
            ? target.sell / target.unit
            : 1
          : source.buy / source.unit,
    };
  }, [amount, from, to, rateMap]);

  async function loadRates(nextDate: string) {
    setDate(nextDate);
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/forex?date=${encodeURIComponent(nextDate)}&lang=${lang}`,
        { headers: { Accept: "application/json" } },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = (await response.json()) as ForexPayload;
      setPayload(data);
      if (data.usedFallback) {
        setError(data.error ?? x.forex.error);
      }
    } catch {
      setError(x.forex.error);
    } finally {
      setLoading(false);
    }
  }

  function swap() {
    setFrom(to);
    setTo(from);
  }

  const sourceLabel = payload.usedFallback ? x.forex.snapshot : x.forex.live;
  const SourceIcon = payload.usedFallback ? WifiOff : Wifi;

  return (
    <>
      <PageHero
        eyebrow={t.home.tools.items.forex}
        title={x.forex.title}
        subtitle={x.forex.subtitle}
        crumbs={[
          { label: t.nav.home, href: "/" },
          { label: x.forex.title },
        ]}
      />

      <section className="section">
        <div className="container-page">
          {/* Source banner */}
          <div
            className={cn(
              "flex flex-col gap-3 rounded-card border p-5 sm:flex-row sm:items-start sm:justify-between",
              payload.usedFallback
                ? "border-gold/40 bg-gold/10"
                : "border-grow/30 bg-grow-tint/50",
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl",
                  payload.usedFallback
                    ? "bg-gold/25 text-gold-hover"
                    : "bg-grow-tint text-grow-ink",
                )}
              >
                <SourceIcon className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-heading">
                  {x.forex.source} · {sourceLabel}
                </p>
                <p className="mt-1 text-sm leading-6 text-body">
                  {x.forex.rateDate}: {payload.rateDate}
                  {payload.publishedOn ? ` · ${x.forex.publishedOn}: ${payload.publishedOn}` : ""}
                </p>
                {payload.usedFallback ? (
                  <p className="mt-1 text-xs leading-5 text-gold-hover">
                    {x.forex.snapshotNote}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <label htmlFor="forex-date" className="sr-only">
                {x.forex.pickDate}
              </label>
              <span className="relative">
                <CalendarDays
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                  aria-hidden
                />
                <input
                  id="forex-date"
                  type="date"
                  value={date}
                  max={todayIso()}
                  onChange={(event) => loadRates(event.target.value)}
                  className="field w-[170px] pl-9 text-xs"
                />
              </span>
              <button
                type="button"
                onClick={() => loadRates(date)}
                disabled={loading}
                className="btn-secondary px-4"
                aria-label={x.forex.retry}
              >
                <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
              </button>
            </div>
          </div>

          {/* Error / loading */}
          {error ? (
            <div role="alert" className="mt-4 flex items-start gap-3 rounded-card border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              <div className="flex-1">
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => loadRates(date)}
                  className="mt-2 text-xs font-semibold underline underline-offset-4"
                >
                  {x.forex.retry}
                </button>
              </div>
            </div>
          ) : null}
          {loading ? (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-tint px-4 py-2 text-xs font-medium text-brand-ink" aria-live="polite">
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
              {x.forex.loading}
            </div>
          ) : null}

          {/* Search + table */}
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={x.forex.searchPlaceholder}
                aria-label={x.forex.searchPlaceholder}
                className="field pl-10"
              />
            </div>
            <p className="inline-flex items-center gap-2 text-xs text-muted">
              <TrendingUp className="size-4 text-brand-ink" aria-hidden />
              {x.forex.lastUpdated}: {payload.rateDate}
            </p>
          </div>

          <div className="mt-6 overflow-hidden rounded-card border border-line bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <caption className="sr-only">{x.forex.tableCaption}</caption>
                <thead className="bg-alt text-[11px] uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">{x.forex.currency}</th>
                    <th scope="col" className="px-5 py-3 font-semibold">{x.forex.unit}</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">{x.forex.buy}</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">{x.forex.sell}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((rate) => (
                    <tr key={rate.code} className="hover:bg-alt/60">
                      <th scope="row" className="px-5 py-3 text-left">
                        <span className="flex items-center gap-2.5">
                          <span className="flex size-9 items-center justify-center rounded-lg bg-brand-tint text-[10px] font-bold text-brand-ink">
                            {rate.code}
                          </span>
                          <span className="font-medium text-heading">{nameFor(rate)}</span>
                        </span>
                      </th>
                      <td className="px-5 py-3 text-body">{formatNumber(rate.unit, lang)}</td>
                      <td className="px-5 py-3 text-right font-medium text-heading">
                        {formatNumber(rate.buy, lang, { decimals: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-heading">
                        {formatNumber(rate.sell, lang, { decimals: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={<Search className="size-6" aria-hidden />}
                title={x.forex.empty}
                text={x.links.emptyText}
                action={
                  <button type="button" onClick={() => setQuery("")} className="btn-secondary">
                    {t.common.reset}
                  </button>
                }
              />
            </div>
          ) : null}

          {/* Converter */}
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="card p-6 lg:col-span-7">
              <h2 className="inline-flex items-center gap-2 text-lg font-semibold">
                <ArrowLeftRight className="size-5 text-brand-ink" aria-hidden />
                {x.forex.converterTitle}
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="forex-amount" className="field-label">
                    {x.forex.amount}
                  </label>
                  <input
                    id="forex-amount"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="forex-from" className="field-label">
                    {x.forex.from}
                  </label>
                  <select
                    id="forex-from"
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                    className="field"
                  >
                    <option value={NPR}>{x.forex.npr}</option>
                    {currencyOptions.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="forex-to" className="field-label">
                    {x.forex.to}
                  </label>
                  <select
                    id="forex-to"
                    value={to}
                    onChange={(event) => setTo(event.target.value)}
                    className="field"
                  >
                    <option value={NPR}>{x.forex.npr}</option>
                    {currencyOptions.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button type="button" onClick={swap} className="btn-secondary w-full">
                    <ArrowLeftRight className="size-4" aria-hidden />
                    {x.forex.swap}
                  </button>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-brand-tint/60 p-5" aria-live="polite">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {x.forex.result}
                </p>
                <p className="mt-2 text-2xl font-semibold text-brand-ink">
                  {conversion
                    ? to === NPR
                      ? formatNPR(conversion.result, lang, { decimals: 2 })
                      : `${formatNumber(conversion.result, lang, { decimals: 2 })} ${to}`
                    : "—"}
                </p>
                {conversion ? (
                  <p className="mt-1 text-xs text-muted">
                    {formatNumber(conversion.value, lang, { decimals: 2 })} {from} ={" "}
                    {formatNumber(conversion.result, lang, { decimals: 2 })} {to}
                  </p>
                ) : null}
              </div>
              <p className="mt-4 text-xs leading-5 text-muted">{x.forex.rateNote}</p>
            </div>

            <div className="card flex flex-col justify-between gap-4 p-6 lg:col-span-5">
              <div>
                <h2 className="text-base font-semibold">{x.forex.source}</h2>
                <p className="mt-2 text-sm leading-6 text-body">
                  {x.forex.subtitle}
                </p>
                <p className="mt-3 rounded-xl bg-alt px-4 py-3 text-xs leading-5 text-muted">
                  {payload.usedFallback ? x.forex.snapshotNote : x.forex.rateNote}
                </p>
              </div>
              <a
                href="https://www.nrb.org.np/forex/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full"
              >
                {x.forex.source}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
