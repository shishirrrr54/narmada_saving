import { describe, expect, it } from "vitest";
import {
  amortizationToCsv,
  calculateEmi,
  summarizeSchedule,
  validateEmiInput,
} from "./emi";

const base = {
  principal: 1_000_000,
  annualRate: 10,
  months: 12,
  method: "reducing" as const,
};

describe("calculateEmi — reducing balance", () => {
  it("matches the standard EMI formula", () => {
    const result = calculateEmi(base);
    expect(result.emi).toBeCloseTo(87915.89, 2);
    expect(result.totalInterest).toBeCloseTo(54990.72, 0);
    expect(result.totalPayment).toBeCloseTo(1_054_990.72, 0);
  });

  it("handles a zero interest rate", () => {
    const result = calculateEmi({ ...base, annualRate: 0 });
    expect(result.emi).toBeCloseTo(83333.33, 2);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBeCloseTo(1_000_000, 0);
  });

  it("closes the balance and repays exactly the principal", () => {
    const result = calculateEmi(base);
    expect(result.schedule).toHaveLength(12);
    expect(result.schedule.at(-1)?.closing).toBe(0);
    const paid = result.schedule.reduce((sum, row) => sum + row.principal, 0);
    expect(paid).toBeCloseTo(1_000_000, 2);
  });

  it("labels schedule dates one month after the start date", () => {
    const result = calculateEmi({ ...base, startDate: "2026-12-04" });
    expect(result.schedule[0].date).toBe("2027-01-04");
    expect(result.schedule[11].date).toBe("2027-12-04");
  });
});

describe("calculateEmi — flat rate", () => {
  it("uses simple interest over the term", () => {
    const result = calculateEmi({ ...base, method: "flat" });
    expect(result.totalInterest).toBeCloseTo(100_000, 2);
    expect(result.emi).toBeCloseTo(91_666.67, 2);
    expect(result.totalPayment).toBeCloseTo(1_100_000, 2);
  });

  it("closes the balance", () => {
    const result = calculateEmi({ ...base, method: "flat" });
    expect(result.schedule.at(-1)?.closing).toBe(0);
  });
});

describe("validation", () => {
  it("rejects out-of-range values", () => {
    expect(validateEmiInput({ ...base, principal: 0 })).toBe("principal");
    expect(validateEmiInput({ ...base, annualRate: 99 })).toBe("rate");
    expect(validateEmiInput({ ...base, months: 0 })).toBe("term");
  });

  it("throws when calculation is requested with invalid values", () => {
    expect(() => calculateEmi({ ...base, months: 0 })).toThrow();
  });
});

describe("summary and CSV", () => {
  it("summarises a two-year loan into two yearly buckets", () => {
    const result = calculateEmi({ ...base, months: 24 });
    expect(result.yearly).toHaveLength(2);
    expect(result.yearly[0].months).toBe(12);
    expect(result.yearly[1].months).toBe(12);
  });

  it("groups by calendar year when a start date is supplied", () => {
    const result = calculateEmi({ ...base, months: 24, startDate: "2026-12-04" });
    expect(result.yearly[0].label).toBe("2027");
    expect(result.yearly.at(-1)?.label).toBe("2028");
  });

  it("produces a CSV with a header, every month and a total", () => {
    const result = calculateEmi(base);
    const csv = amortizationToCsv(result, "schedule");
    const lines = csv.replace(/^\uFEFF/, "").split("\r\n");
    expect(lines[0]).toContain("schedule");
    expect(lines[1]).toContain("Opening balance");
    expect(lines).toHaveLength(15);
    expect(lines.at(-1)).toContain("Total");
  });
});

describe("summarizeSchedule", () => {
  it("is re-exported under an easier name", () => {
    const result = calculateEmi(base);
    expect(summarizeSchedule(result.schedule)).toEqual(result.yearly);
  });
});
