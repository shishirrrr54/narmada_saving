import { forexFallback, type ForexRate } from "./content";

export const NRB_ENDPOINT = "https://www.nrb.org.np/api/forex/v1/rates";
export const FOREX_REVALIDATE_SECONDS = 3600;

export type ForexPayload = {
  rates: ForexRate[];
  rateDate: string;
  publishedOn: string;
  source: "nrb" | "fallback";
  usedFallback: boolean;
  fetchedAt: string;
  error?: string;
};

type NrbCurrency = {
  iso3?: string;
  name?: string;
  unit?: number;
};

type NrbRate = {
  currency?: NrbCurrency;
  buy?: string | number;
  sell?: string | number;
};

type NrbDay = {
  date?: string;
  published_on?: string;
  rates?: NrbRate[];
};

type NrbResponse = {
  status?: { code?: number };
  data?: { payload?: NrbDay[] };
};

/** Nepali names for the currencies NRB publishes. Unknown codes fall back to English. */
export const CURRENCY_NAMES_NE: Record<string, string> = {
  INR: "भारतीय रुपैयाँ",
  USD: "अमेरिकी डलर",
  EUR: "युरोपेली यूरो",
  GBP: "बेलायती पाउन्ड स्टर्लिङ",
  CHF: "स्विस फ्र्याङ्क",
  AUD: "अस्ट्रेलियन डलर",
  CAD: "क्यानडियन डलर",
  SGD: "सिंगापुर डलर",
  JPY: "जापानी येन",
  CNY: "चिनियाँ युआन",
  SAR: "साउदी रियाल",
  QAR: "कतारी रियाल",
  THB: "थाई बाट",
  AED: "संयुक्त अरब इमिरेट्स दिरहम",
  MYR: "मलेसियन रिङ्गिट",
  KRW: "दक्षिण कोरियाली वोन",
  SEK: "स्विडिस क्रोनर",
  DKK: "डेनिस क्रोनर",
  HKD: "हङकङ डलर",
  KWD: "कुवेती दिनार",
  BHD: "बहराइन दिनार",
  OMR: "ओमानी रियाल",
};

function todayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidIsoDate(value: string) {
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

export function normalizeDate(value: string | null | undefined) {
  if (value && isValidIsoDate(value)) return value;
  return todayIso();
}

export function fallbackPayload(error?: string): ForexPayload {
  return {
    rates: forexFallback.rates,
    rateDate: forexFallback.lastUpdated,
    publishedOn: forexFallback.publishedOn,
    source: "fallback",
    usedFallback: true,
    fetchedAt: new Date().toISOString(),
    error,
  };
}

function normaliseName(name: string | undefined, code: string, lang: "en" | "ne") {
  if (lang === "ne") return CURRENCY_NAMES_NE[code] ?? name ?? code;
  return name ?? code;
}

export function mapNrbDay(day: NrbDay, lang: "en" | "ne" = "en"): ForexRate[] {
  return (day.rates ?? [])
    .map((entry) => {
      const code = entry.currency?.iso3?.toUpperCase();
      const buy = Number(entry.buy);
      const sell = Number(entry.sell);
      if (!code || !Number.isFinite(buy) || !Number.isFinite(sell)) return null;
      return {
        code,
        name: normaliseName(entry.currency?.name, code, lang),
        unit: entry.currency?.unit ?? 1,
        buy,
        sell,
      } satisfies ForexRate;
    })
    .filter((rate): rate is ForexRate => rate !== null);
}

/**
 * Fetch a single day of NRB rates. The page and the API route both use this.
 * Any network/parse problem returns the clearly-labelled saved snapshot.
 */
export async function getForexRates(
  date?: string | null,
  lang: "en" | "ne" = "en",
): Promise<ForexPayload> {
  const requested = normalizeDate(date);
  const url = `${NRB_ENDPOINT}?page=1&per_page=100&from=${requested}&to=${requested}`;

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent":
          "Mozilla/5.0 (compatible; NarmadaCoopWebsite/1.0; +https://www.narmada.coop)",
      },
      next: { revalidate: FOREX_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) {
      return fallbackPayload(`NRB responded with HTTP ${response.status}.`);
    }

    const json = (await response.json()) as NrbResponse;
    const day = json.data?.payload?.find((item) => (item.rates?.length ?? 0) > 0);
    if (!day) {
      return fallbackPayload("Nepal Rastra Bank has no published rates for this date.");
    }

    const rates = mapNrbDay(day, lang);
    if (rates.length === 0) {
      return fallbackPayload("Nepal Rastra Bank returned an empty rate list.");
    }

    return {
      rates,
      rateDate: day.date ?? requested,
      publishedOn: day.published_on ?? "",
      source: "nrb",
      usedFallback: false,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    return fallbackPayload(
      error instanceof Error ? error.message : "Unknown forex fetch error.",
    );
  }
}
