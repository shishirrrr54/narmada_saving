/**
 * EMI and amortization maths.
 *
 * Everything here is pure so it can be unit-tested without a browser.
 * Reducing balance: EMI = P·r·(1+r)^n / ((1+r)^n − 1), r = annualRate/12/100.
 * r = 0 falls back to P/n. Flat rate: interest = P·rate·years/100, EMI =
 * (P + interest)/n.
 */

export type EmiMethod = "reducing" | "flat";

export type EmiInput = {
  principal: number;
  annualRate: number;
  months: number;
  method: EmiMethod;
  /** Optional ISO date (YYYY-MM-DD); when present, schedule rows get dates. */
  startDate?: string;
};

export type EmiScheduleRow = {
  month: number;
  date?: string;
  opening: number;
  emi: number;
  principal: number;
  interest: number;
  closing: number;
};

export type EmiYearSummary = {
  key: number;
  label: string;
  months: number;
  principal: number;
  interest: number;
  total: number;
  closing: number;
};

export type EmiResult = {
  principal: number;
  annualRate: number;
  months: number;
  method: EmiMethod;
  emi: number;
  totalInterest: number;
  totalPayment: number;
  schedule: EmiScheduleRow[];
  yearly: EmiYearSummary[];
};

export const EMI_LIMITS = {
  principal: { min: 1_000, max: 100_000_000 },
  annualRate: { min: 0, max: 30 },
  months: { min: 1, max: 480 },
} as const;

function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isValidDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function addMonths(isoDate: string, months: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const target = new Date(year, month - 1 + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(day, lastDay));
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, "0");
  const d = String(target.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function validateEmiInput(input: EmiInput): string | null {
  if (
    !Number.isFinite(input.principal) ||
    input.principal < EMI_LIMITS.principal.min ||
    input.principal > EMI_LIMITS.principal.max
  ) {
    return "principal";
  }
  if (
    !Number.isFinite(input.annualRate) ||
    input.annualRate < EMI_LIMITS.annualRate.min ||
    input.annualRate > EMI_LIMITS.annualRate.max
  ) {
    return "rate";
  }
  const months = Math.round(input.months);
  if (
    !Number.isFinite(input.months) ||
    months < EMI_LIMITS.months.min ||
    months > EMI_LIMITS.months.max
  ) {
    return "term";
  }
  if (input.startDate && !isValidDate(input.startDate)) return "startDate";
  if (input.method !== "reducing" && input.method !== "flat") return "method";
  return null;
}

export function calculateEmi(input: EmiInput): EmiResult {
  const error = validateEmiInput(input);
  if (error) throw new Error(`Invalid EMI input: ${error}`);

  const principal = input.principal;
  const annualRate = input.annualRate;
  const months = Math.round(input.months);
  const method = input.method;
  const startDate =
    input.startDate && isValidDate(input.startDate) ? input.startDate : undefined;
  const monthlyRate = annualRate / 12 / 100;

  const schedule: EmiScheduleRow[] = [];
  let balance = principal;
  let totalInterest = 0;

  if (method === "reducing") {
    const factor = Math.pow(1 + monthlyRate, months);
    const rawEmi =
      monthlyRate === 0
        ? principal / months
        : (principal * monthlyRate * factor) / (factor - 1);
    const emi = round2(rawEmi);

    for (let month = 1; month <= months; month += 1) {
      const opening = round2(balance);
      const interest = round2(opening * monthlyRate);
      let principalPaid = round2(emi - interest);
      let payment = emi;

      if (month === months || principalPaid > opening) {
        principalPaid = opening;
        payment = round2(principalPaid + interest);
      }

      const closing = round2(opening - principalPaid);
      balance = closing;
      totalInterest = round2(totalInterest + interest);

      schedule.push({
        month,
        date: startDate ? addMonths(startDate, month) : undefined,
        opening,
        emi: payment,
        principal: principalPaid,
        interest,
        closing: month === months ? 0 : closing,
      });
    }
  } else {
    const totalFlatInterest =
      (principal * annualRate * (months / 12)) / 100;
    const monthlyInterest = totalFlatInterest / months;
    const monthlyPrincipal = principal / months;

    for (let month = 1; month <= months; month += 1) {
      const opening = round2(balance);
      const last = month === months;
      const principalPaid = last
        ? round2(opening)
        : round2(monthlyPrincipal);
      const interest = last
        ? round2(totalFlatInterest - totalInterest)
        : round2(monthlyInterest);
      const payment = round2(principalPaid + interest);
      const closing = last ? 0 : round2(opening - principalPaid);
      balance = closing;
      totalInterest = round2(totalInterest + interest);

      schedule.push({
        month,
        date: startDate ? addMonths(startDate, month) : undefined,
        opening,
        emi: payment,
        principal: principalPaid,
        interest,
        closing,
      });
    }
  }

  const totalPayment = round2(principal + totalInterest);

  return {
    principal,
    annualRate,
    months,
    method,
    emi:
      method === "flat"
        ? round2((principal + totalInterest) / months)
        : (schedule[0]?.emi ?? 0),
    totalInterest,
    totalPayment,
    schedule,
    yearly: summariseByYear(schedule),
  };
}

export function summariseByYear(
  schedule: EmiScheduleRow[],
): EmiYearSummary[] {
  const buckets = new Map<number, EmiYearSummary>();

  for (const row of schedule) {
    const key = row.date
      ? Number(row.date.slice(0, 4))
      : Math.floor((row.month - 1) / 12) + 1;
    const label = row.date ? String(key) : `Year ${key}`;
    const current =
      buckets.get(key) ??
      ({
        key,
        label,
        months: 0,
        principal: 0,
        interest: 0,
        total: 0,
        closing: row.closing,
      } satisfies EmiYearSummary);

    current.months += 1;
    current.principal = round2(current.principal + row.principal);
    current.interest = round2(current.interest + row.interest);
    current.total = round2(current.total + row.emi);
    current.closing = row.closing;
    buckets.set(key, current);
  }

  return Array.from(buckets.values()).sort((a, b) => a.key - b.key);
}

/** US-spelling alias used by tests and external callers. */
export const summarizeSchedule = summariseByYear;

function csvCell(value: string | number | undefined) {
  if (value === undefined) return "";
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Builds a spreadsheet-safe CSV string (with a UTF-8 BOM). Amounts are written
 * as plain numbers so they stay numeric when opened in Excel or Sheets.
 */
export function amortizationToCsv(result: EmiResult, filename?: string) {
  const header = [
    "Month",
    "Date",
    "Opening balance (NPR)",
    "EMI (NPR)",
    "Principal (NPR)",
    "Interest (NPR)",
    "Closing balance (NPR)",
  ];
  const lines = [header.join(",")];
  for (const row of result.schedule) {
    lines.push(
      [
        row.month,
        row.date ?? "",
        row.opening.toFixed(2),
        row.emi.toFixed(2),
        row.principal.toFixed(2),
        row.interest.toFixed(2),
        row.closing.toFixed(2),
      ].join(","),
    );
  }
  lines.push(
    [
      "Total",
      "",
      result.principal.toFixed(2),
      result.totalPayment.toFixed(2),
      result.principal.toFixed(2),
      result.totalInterest.toFixed(2),
      "0.00",
    ].join(","),
  );
  if (filename) {
    lines.unshift(`# ${csvCell(filename)}`);
  }
  return `\uFEFF${lines.join("\r\n")}`;
}
