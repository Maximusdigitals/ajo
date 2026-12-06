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

/** Coin amount with 2 decimals for USDC, up to 2 for SOL. */
export function coinAmount(amount: number, coin: string): string {
  const n = amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${n} ${coin}`;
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

/** Initials for an avatar, e.g. Maya -> MA, Ada Lovelace -> AL. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Whole days from today until the given date (negative if past). */
export function daysUntil(d: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}
