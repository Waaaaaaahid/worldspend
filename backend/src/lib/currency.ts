export interface CurrencyConversionResult {
  originalAmount: number;
  originalCurrency: string;
  normalizedAmountUSD: number;
  exchangeRate: number; // 1 unit of originalCurrency = exchangeRate USD
  rateTimestamp: Date;
  source: "live-api" | "reference-table";
}

// Reference USD conversion rates (1 unit of currency -> USD) used when EXCHANGE_RATE_API_KEY is not configured.
// Historical transactions persist their snapshot rate so leaderboard totals never shift retroactively.
const REFERENCE_USD_RATES: Record<string, number> = {
  USD: 1.0,
  INR: 0.0119,
  EUR: 1.08,
  GBP: 1.27,
  CAD: 0.72,
  AUD: 0.65,
  SGD: 0.74,
  AED: 0.2723,
  JPY: 0.0065,
  CHF: 1.13,
  KRW: 0.00072,
  BRL: 0.175,
  SEK: 0.094,
  NOK: 0.091,
  SAR: 0.2666,
  MXN: 0.049,
  IDR: 0.000063,
  TRY: 0.029,
  PLN: 0.25,
  THB: 0.029,
  ZAR: 0.055,
  NZD: 0.59,
  HKD: 0.128,
  TWD: 0.031,
};

export const SUPPORTED_CURRENCIES = ["USD", "INR", "EUR", "GBP", "CAD", "AUD", "SGD", "AED"] as const;

export async function convertToUSD(
  amount: number,
  currency: string
): Promise<CurrencyConversionResult> {
  const normalizedCurrency = currency.trim().toUpperCase();
  const now = new Date();

  if (normalizedCurrency === "USD") {
    return {
      originalAmount: amount,
      originalCurrency: "USD",
      normalizedAmountUSD: Number(amount.toFixed(2)),
      exchangeRate: 1,
      rateTimestamp: now,
      source: "reference-table",
    };
  }

  const apiKey = process.env.EXCHANGE_RATE_API_KEY;
  if (apiKey) {
    try {
      const res = await fetch(
        `https://v6.exchangerate-api.com/v6/${apiKey}/pair/${normalizedCurrency}/USD`,
        { next: { revalidate: 3600 } }
      );
      if (res.ok) {
        const data = (await res.json()) as { conversion_rate?: number };
        if (typeof data.conversion_rate === "number" && data.conversion_rate > 0) {
          return {
            originalAmount: amount,
            originalCurrency: normalizedCurrency,
            normalizedAmountUSD: Number((amount * data.conversion_rate).toFixed(2)),
            exchangeRate: data.conversion_rate,
            rateTimestamp: now,
            source: "live-api",
          };
        }
      }
    } catch {
      // Fall through to reference table if external rate API is temporarily unreachable
    }
  }

  const rate = REFERENCE_USD_RATES[normalizedCurrency] ?? 1.0;
  return {
    originalAmount: amount,
    originalCurrency: normalizedCurrency,
    normalizedAmountUSD: Number((amount * rate).toFixed(2)),
    exchangeRate: rate,
    rateTimestamp: now,
    source: "reference-table",
  };
}

export function formatCurrency(amount: number, currency = "USD"): string {
  const code = currency.toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: code === "JPY" || code === "KRW" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toFixed(2)}`;
  }
}

export function formatUSDCompact(amount: number): string {
  if (amount >= 1_000_000_000) return `$${(amount / 1_000_000_000).toFixed(2)}B`;
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(1)}K`;
  return formatCurrency(amount, "USD");
}
