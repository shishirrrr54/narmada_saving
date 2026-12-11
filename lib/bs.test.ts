import { describe, expect, it } from "vitest";
import {
  adToBs,
  bsToAd,
  daysInBsMonth,
  isWithinAdRange,
  isWithinBsRange,
  toNepaliDigits,
  weekdayIndex,
} from "./bs";

/**
 * Independent, verifiable conversion pairs. Each BS date is the first day of
 * Baisakh (Nepali New Year) except the last, which is the library's upper bound.
 */
const PAIRS = [
  { bs: { year: 2000, month: 1, day: 1 }, ad: { year: 1943, month: 4, day: 14 } },
  { bs: { year: 2050, month: 1, day: 1 }, ad: { year: 1993, month: 4, day: 13 } },
  { bs: { year: 2070, month: 1, day: 1 }, ad: { year: 2013, month: 4, day: 14 } },
  { bs: { year: 2081, month: 1, day: 1 }, ad: { year: 2024, month: 4, day: 13 } },
  { bs: { year: 2082, month: 1, day: 1 }, ad: { year: 2025, month: 4, day: 14 } },
  { bs: { year: 2083, month: 1, day: 1 }, ad: { year: 2026, month: 4, day: 14 } },
  { bs: { year: 2083, month: 8, day: 18 }, ad: { year: 2026, month: 12, day: 4 } },
  { bs: { year: 2090, month: 12, day: 30 }, ad: { year: 2034, month: 4, day: 13 } },
];

describe("BS → AD", () => {
  it.each(PAIRS)("converts $bs to $ad", ({ bs, ad }) => {
    const result = bsToAd(bs.year, bs.month, bs.day);
    expect({ year: result.year, month: result.month, day: result.day }).toEqual(ad);
  });
});

describe("AD → BS", () => {
  it.each(PAIRS)("converts $ad back to $bs", ({ bs, ad }) => {
    expect(adToBs(ad.year, ad.month, ad.day)).toEqual(bs);
  });
});

describe("range and month helpers", () => {
  it("knows the supported range", () => {
    expect(isWithinBsRange(2000, 1, 1)).toBe(true);
    expect(isWithinBsRange(2090, 12, 30)).toBe(true);
    expect(isWithinBsRange(1999, 12, 30)).toBe(false);
    expect(isWithinBsRange(2091, 1, 1)).toBe(false);
    expect(isWithinBsRange(2083, 13, 1)).toBe(false);
  });

  it("rejects AD dates outside the BS range", () => {
    expect(isWithinAdRange(1943, 4, 13)).toBe(false);
    expect(isWithinAdRange(1943, 4, 14)).toBe(true);
    expect(isWithinAdRange(2034, 4, 14)).toBe(false);
  });

  it("returns a sensible number of days for every BS month", () => {
    for (let month = 1; month <= 12; month += 1) {
      const days = daysInBsMonth(2083, month);
      expect(days).toBeGreaterThanOrEqual(29);
      expect(days).toBeLessThanOrEqual(32);
    }
  });

  it("computes weekday from the converted AD date", () => {
    // 2026-04-14 was a Tuesday (2), and BS 2083/01/01 is the same day.
    expect(weekdayIndex(2083, 1, 1)).toBe(2);
  });

  it("throws a clear error outside the range", () => {
    expect(() => bsToAd(1999, 1, 1)).toThrow(/supported range/);
    expect(() => adToBs(1900, 1, 1)).toThrow(/supported range/);
  });

  it("converts digits to Devanagari", () => {
    expect(toNepaliDigits("2083-12-04")).toBe("२०८३-१२-०४");
  });
});
