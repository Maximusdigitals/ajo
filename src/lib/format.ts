export function money(amount: number, currency: string): string {
  const info = currencySymbol(currency);
  const n = amount.toLocaleString("en-US", {
    minimumFractionDigits: amount < 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${info}${n}`;
}

export function currencySymbol(code: string): string {
  const map: Record<string, string> = {
    USD: "$",
    NGN: "₦",
    MXN: "$",
    ZAR: "R",
    INR: "₹",
    IDR: "Rp ",
    EUR: "€",
    GBP: "£",
    PHP: "₱",
    KES: "KSh ",
  };
  return map[code] ?? "$";
}

/** Convert a USD amount into a display currency using CoinGecko rates. */
export function inCurrency(
  usd: number,
  currency: string,
  perUsd: Record<string, number>
): number {
  return usd * (perUsd[currency] ?? 1);
}

/** Short date, e.g. 12 Dec 2026. */
export function shortDate(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Weekday + short date, e.g. Sat 12 Dec. */
export function dayDate(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}
