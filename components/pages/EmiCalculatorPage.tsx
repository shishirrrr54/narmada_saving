"use client";

import { useMemo, useState } from "react";
import {
  Calculator,
  Download,
  Info,
  PieChart,
  Printer,
  RotateCcw,
  Sprout,
  Table2,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHero } from "@/components/ui/PageHero";
import {
  amortizationToCsv,
  calculateEmi,
  EMI_LIMITS,
  validateEmiInput,
  type EmiMethod,
} from "@/lib/emi";
import { cn, formatNPR, formatNumber } from "@/lib/utils";
import { extras } from "@/lib/translations";

type TermUnit = "months" | "years";
type ScheduleView = "monthly" | "yearly";

export function EmiCalculatorPage() {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const { rates } = content;
  const x = extras[lang];

  const [amountInput, setAmountInput] = useState("1000000");
  const [rateInput, setRateInput] = useState("10");
  const [termInput, setTermInput] = useState("5");
  const [termUnit, setTermUnit] = useState<TermUnit>("years");
  const [method, setMethod] = useState<EmiMethod>("reducing");
  const [startDate, setStartDate] = useState("");
  const [view, setView] = useState<ScheduleView>("monthly");

  const amount = Number(amountInput);
  const rate = Number(rateInput);
  const term = Number(termInput);
  const months =
    termUnit === "years" ? Math.round(term * 12) : Math.round(term);

  const input = useMemo(
    () => ({
      principal: amount,
      annualRate: rate,
      months,
      method,
      startDate: startDate || undefined,
    }),
    [amount, rate, months, method, startDate],
  );

  const errorKey = validateEmiInput(input);
  const result = useMemo(() => {
    if (errorKey) return null;
    try {
      return calculateEmi(input);
    } catch {
      return null;
    }
  }, [errorKey, input]);

  const fieldErrors = {
    amount:
      errorKey === "principal" ? x.emi.invalidAmount : undefined,
    rate: errorKey === "rate" ? x.emi.invalidRate : undefined,
    term: errorKey === "term" ? x.emi.invalidTerm : undefined,
  };
  const hasError = Boolean(fieldErrors.amount || fieldErrors.rate || fieldErrors.term);

  function changeUnit(next: TermUnit) {
    if (next === termUnit) return;
    if (next === "months") {
      setTermInput(String(Math.min(EMI_LIMITS.months.max, Math.max(1, Math.round(term * 12)))));
    } else {
      setTermInput(String(Math.min(40, Math.max(1, Math.round(term / 12)))));
    }
    setTermUnit(next);
  }

  function applyLoanType(rateValue: number | null, defaultMonths: number) {
    if (rateValue !== null) setRateInput(String(rateValue));
    setTermUnit("months");
    setTermInput(String(defaultMonths));
  }

  function reset() {
    setAmountInput("1000000");
    setRateInput("10");
    setTermInput("5");
    setTermUnit("years");
    setMethod("reducing");
    setStartDate("");
    setView("monthly");
  }

  function downloadCsv() {
    if (!result) return;
    const csv = amortizationToCsv(result);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${x.emi.csvName}-${Math.round(result.principal)}-${result.months}mo.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const principalShare = result
    ? Math.max(0, Math.min(100, (result.principal / result.totalPayment) * 100))
    : 0;
  const interestShare = 100 - principalShare;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const principalDash = (principalShare / 100) * circumference;

  return (
    <>
      <PageHero
        eyebrow={t.home.tools.items.emi}
        title={x.emi.title}
        subtitle={x.emi.subtitle}
        crumbs={[
          { label: t.nav.home, href: "/" },
          { label: x.emi.title },
        ]}
      />

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          {/* Inputs */}
          <div className="lg:col-span-5">
            <div className="card p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="icon-tile">
                  <Calculator className="size-6" aria-hidden />
                </span>
                <h2 className="text-lg font-semibold">{x.emi.title}</h2>
              </div>

              <div className="mt-6 space-y-6">
                {/* Amount */}
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <label htmlFor="emi-amount" className="field-label mb-0">
                      {x.emi.loanAmount}
                    </label>
                    <span className="text-xs text-muted">
                      {formatNPR(Number.isFinite(amount) ? amount : 0, lang)}
                    </span>
                  </div>
                  <input
                    id="emi-amount"
                    type="number"
                    inputMode="numeric"
                    min={EMI_LIMITS.principal.min}
                    max={EMI_LIMITS.principal.max}
                    step={1000}
                    value={amountInput}
                    onChange={(event) => setAmountInput(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.amount)}
                    aria-describedby={fieldErrors.amount ? "emi-amount-error" : undefined}
                    className="field mt-2"
                    placeholder={x.emi.amountPlaceholder}
                  />
                  <input
                    type="range"
                    aria-label={x.emi.loanAmount}
                    min={EMI_LIMITS.principal.min}
                    max={10_000_000}
                    step={10_000}
                    value={Math.min(10_000_000, Math.max(EMI_LIMITS.principal.min, amount || 0))}
                    onChange={(event) => setAmountInput(event.target.value)}
                    className="mt-3 w-full accent-brand"
                  />
                  {fieldErrors.amount ? (
                    <p id="emi-amount-error" className="mt-2 text-xs font-medium text-danger">
                      {fieldErrors.amount}
                    </p>
                  ) : null}
                </div>

                {/* Rate */}
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <label htmlFor="emi-rate" className="field-label mb-0">
                      {x.emi.interestRate}
                    </label>
                    <span className="text-xs text-muted">{x.emi.rateChip}</span>
                  </div>
                  <input
                    id="emi-rate"
                    type="number"
                    inputMode="decimal"
                    min={EMI_LIMITS.annualRate.min}
                    max={EMI_LIMITS.annualRate.max}
                    step={0.05}
                    value={rateInput}
                    onChange={(event) => setRateInput(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.rate)}
                    aria-describedby={fieldErrors.rate ? "emi-rate-error" : undefined}
                    className="field mt-2"
                    placeholder={x.emi.ratePlaceholder}
                  />
                  <input
                    type="range"
                    aria-label={x.emi.interestRate}
                    min={EMI_LIMITS.annualRate.min}
                    max={EMI_LIMITS.annualRate.max}
                    step={0.05}
                    value={Math.min(
                      EMI_LIMITS.annualRate.max,
                      Math.max(EMI_LIMITS.annualRate.min, rate || 0),
                    )}
                    onChange={(event) => setRateInput(event.target.value)}
                    className="mt-3 w-full accent-brand"
                  />
                  {fieldErrors.rate ? (
                    <p id="emi-rate-error" className="mt-2 text-xs font-medium text-danger">
                      {fieldErrors.rate}
                    </p>
                  ) : null}

                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {x.emi.rateChip} · {x.emi.rateAsOf} {rates.effectiveFrom[lang]}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {rates.loanTypes.map((type) => (
                        <button
                          key={type.key}
                          type="button"
                          onClick={() => applyLoanType(type.rate, type.defaultMonths)}
                          className="inline-flex items-center gap-2 rounded-full border border-line bg-alt px-3 py-1.5 text-xs font-medium text-heading transition hover:border-brand/40 hover:bg-brand-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <Sprout className="size-3.5 text-grow-ink" aria-hidden />
                          {type.label[lang]}
                          <span className="text-muted">
                            {type.rate !== null
                              ? `${formatNumber(type.rate, lang, { decimals: 2 })}%`
                              : x.emi.rateNotPublished}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Term */}
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <label htmlFor="emi-term" className="field-label mb-0">
                      {x.emi.term}
                    </label>
                    <div className="flex rounded-full border border-line bg-alt p-0.5">
                      {(
                        [
                          { key: "months", label: x.emi.months },
                          { key: "years", label: x.emi.years },
                        ] as const
                      ).map((unit) => (
                        <button
                          key={unit.key}
                          type="button"
                          onClick={() => changeUnit(unit.key)}
                          aria-pressed={termUnit === unit.key}
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold transition",
                            termUnit === unit.key
                              ? "bg-brand text-white shadow-sm"
                              : "text-body hover:text-heading",
                          )}
                        >
                          {unit.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="emi-term"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={termUnit === "years" ? 40 : EMI_LIMITS.months.max}
                    step={1}
                    value={termInput}
                    onChange={(event) => setTermInput(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.term)}
                    aria-describedby={fieldErrors.term ? "emi-term-error" : undefined}
                    className="field mt-2"
                    placeholder={x.emi.termPlaceholder}
                  />
                  <input
                    type="range"
                    aria-label={x.emi.term}
                    min={1}
                    max={termUnit === "years" ? 40 : EMI_LIMITS.months.max}
                    step={1}
                    value={Math.max(
                      1,
                      Math.min(
                        termUnit === "years" ? 40 : EMI_LIMITS.months.max,
                        term || 1,
                      ),
                    )}
                    onChange={(event) => setTermInput(event.target.value)}
                    className="mt-3 w-full accent-brand"
                  />
                  {fieldErrors.term ? (
                    <p id="emi-term-error" className="mt-2 text-xs font-medium text-danger">
                      {fieldErrors.term}
                    </p>
                  ) : null}
                  <p className="mt-1.5 text-xs text-muted">
                    {formatNumber(months, lang)} {x.emi.months}
                  </p>
                </div>

                {/* Method */}
                <fieldset>
                  <legend className="field-label">{x.emi.method}</legend>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(
                      [
                        { key: "reducing", label: x.emi.reducing },
                        { key: "flat", label: x.emi.flat },
                      ] as const
                    ).map((option) => (
                      <label
                        key={option.key}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition",
                          method === option.key
                            ? "border-brand bg-brand-tint text-brand-ink"
                            : "border-line bg-alt text-body hover:border-brand/30",
                        )}
                      >
                        <input
                          type="radio"
                          name="emi-method"
                          value={option.key}
                          checked={method === option.key}
                          onChange={() => setMethod(option.key)}
                          className="size-4 accent-brand"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* Start date */}
                <div>
                  <label htmlFor="emi-start" className="field-label">
                    {x.emi.startDate}
                  </label>
                  <input
                    id="emi-start"
                    type="date"
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                    aria-invalid={errorKey === "startDate"}
                    className="field"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button type="button" onClick={reset} className="btn-secondary">
                    <RotateCcw className="size-4" aria-hidden />
                    {x.emi.reset}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-7">
            {result ? (
              <div className="space-y-6">
                <div className="card overflow-hidden">
                  <div className="grid gap-px bg-line sm:grid-cols-3">
                    <div className="bg-card p-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {x.emi.monthlyEmi}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-brand-ink">
                        {formatNPR(result.emi, lang)}
                      </p>
                    </div>
                    <div className="bg-card p-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {x.emi.totalInterest}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-gold-hover">
                        {formatNPR(result.totalInterest, lang)}
                      </p>
                    </div>
                    <div className="bg-card p-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {x.emi.totalPayment}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-heading">
                        {formatNPR(result.totalPayment, lang)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-6 border-t border-line p-6 sm:flex-row">
                    <div className="relative size-40 shrink-0">
                      <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={`${x.emi.split}: ${x.emi.principal} ${formatNumber(principalShare, lang, { decimals: 1 })}%, ${x.emi.interest} ${formatNumber(interestShare, lang, { decimals: 1 })}%`}>
                        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgb(var(--gold))" strokeWidth="14" />
                        <circle
                          cx="50"
                          cy="50"
                          r={radius}
                          fill="none"
                          stroke="rgb(var(--brand))"
                          strokeWidth="14"
                          strokeDasharray={`${principalDash} ${circumference}`}
                          strokeLinecap="butt"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <PieChart className="size-4 text-muted" aria-hidden />
                        <span className="mt-1 text-xs font-semibold text-heading">
                          {x.emi.split}
                        </span>
                      </div>
                    </div>
                    <div className="w-full space-y-3">
                      <div className="flex items-center justify-between gap-4 rounded-xl bg-brand-tint/70 px-4 py-2.5">
                        <span className="inline-flex items-center gap-2 text-sm text-body">
                          <span className="size-2.5 rounded-full bg-brand" aria-hidden />
                          {x.emi.principal}
                        </span>
                        <span className="text-sm font-semibold text-heading">
                          {formatNPR(result.principal, lang)} ({formatNumber(principalShare, lang, { decimals: 1 })}%)
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4 rounded-xl bg-gold/15 px-4 py-2.5">
                        <span className="inline-flex items-center gap-2 text-sm text-body">
                          <span className="size-2.5 rounded-full bg-gold" aria-hidden />
                          {x.emi.interest}
                        </span>
                        <span className="text-sm font-semibold text-heading">
                          {formatNPR(result.totalInterest, lang)} ({formatNumber(interestShare, lang, { decimals: 1 })}%)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-line px-6 py-4">
                    <button type="button" onClick={downloadCsv} className="btn-secondary">
                      <Download className="size-4" aria-hidden />
                      {x.emi.downloadCsv}
                    </button>
                    <button type="button" onClick={() => window.print()} className="btn-secondary">
                      <Printer className="size-4" aria-hidden />
                      {x.emi.print}
                    </button>
                  </div>
                </div>

                {/* Schedule */}
                <div className="card overflow-hidden">
                  <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="inline-flex items-center gap-2 text-base font-semibold">
                      <Table2 className="size-4 text-brand-ink" aria-hidden />
                      {view === "monthly" ? x.emi.monthlySchedule : x.emi.yearlySummary}
                    </h2>
                    <div className="flex rounded-full border border-line bg-alt p-0.5">
                      {(
                        [
                          { key: "monthly", label: x.emi.monthlySchedule },
                          { key: "yearly", label: x.emi.yearlySummary },
                        ] as const
                      ).map((option) => (
                        <button
                          key={option.key}
                          type="button"
                          onClick={() => setView(option.key)}
                          aria-pressed={view === option.key}
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold transition",
                            view === option.key
                              ? "bg-brand text-white shadow-sm"
                              : "text-body hover:text-heading",
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="max-h-[28rem] overflow-auto">
                    {view === "monthly" ? (
                      <table className="w-full min-w-[740px] border-collapse text-right text-xs sm:text-sm">
                        <caption className="sr-only">{x.emi.monthlySchedule}</caption>
                        <thead className="sticky top-0 bg-alt text-[11px] uppercase tracking-wide text-muted">
                          <tr>
                            <th scope="col" className="px-3 py-2 text-left font-semibold">{x.emi.month}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.opening}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.emi}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.principalPaid}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.interestPaid}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.closing}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.schedule.map((row) => (
                            <tr key={row.month} className="border-t border-line/70">
                              <th scope="row" className="px-3 py-2 text-left font-medium text-heading">
                                {formatNumber(row.month, lang)}
                                {row.date ? (
                                  <span className="ml-1 hidden text-[10px] text-muted sm:inline">
                                    {row.date}
                                  </span>
                                ) : null}
                              </th>
                              <td className="px-3 py-2 text-body">{formatNPR(row.opening, lang)}</td>
                              <td className="px-3 py-2 font-medium text-heading">{formatNPR(row.emi, lang)}</td>
                              <td className="px-3 py-2 text-body">{formatNPR(row.principal, lang)}</td>
                              <td className="px-3 py-2 text-body">{formatNPR(row.interest, lang)}</td>
                              <td className="px-3 py-2 text-body">{formatNPR(row.closing, lang)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <table className="w-full min-w-[560px] border-collapse text-right text-xs sm:text-sm">
                        <caption className="sr-only">{x.emi.yearlySummary}</caption>
                        <thead className="sticky top-0 bg-alt text-[11px] uppercase tracking-wide text-muted">
                          <tr>
                            <th scope="col" className="px-3 py-2 text-left font-semibold">{x.emi.year}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.principalPaid}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.interestPaid}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.totalPayment}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{x.emi.closing}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.yearly.map((row) => (
                            <tr key={row.key} className="border-t border-line/70">
                              <th scope="row" className="px-3 py-2 text-left font-medium text-heading">
                                {row.label}
                              </th>
                              <td className="px-3 py-2 text-body">{formatNPR(row.principal, lang)}</td>
                              <td className="px-3 py-2 text-body">{formatNPR(row.interest, lang)}</td>
                              <td className="px-3 py-2 font-medium text-heading">{formatNPR(row.total, lang)}</td>
                              <td className="px-3 py-2 text-body">{formatNPR(row.closing, lang)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                <p className="flex items-start gap-2 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-5 text-body">
                  <Info className="mt-0.5 size-4 shrink-0 text-gold-hover" aria-hidden />
                  {x.emi.disclaimer}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="card p-6">
                  <EmptyState
                    tone="brand"
                    icon={<Calculator className="size-6" aria-hidden />}
                    title={t.tools.emi.emptyState}
                    text={hasError ? t.tools.emi.invalid : t.tools.emi.currencyNote}
                  />
                </div>
                <p className="flex items-start gap-2 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-5 text-body">
                  <Info className="mt-0.5 size-4 shrink-0 text-gold-hover" aria-hidden />
                  {x.emi.disclaimer}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
