// Live prices from CoinGecko. Labels are honest: every price on screen
// carries its source and its freshness, stale is labelled stale, and
// demo is labelled demo. The server route (/api/prices) uses the Demo
// key when it exists. On a static host there is no server route, so the
// browser calls CoinGecko's public no-key endpoint directly. If both
// fail, the app shows clearly labelled demo prices and never passes
// them off as live.

export type PriceState = {
  /** SOL price in USD. */
  solUsd: number | null;
  /** USDC price in USD (about $1). */
  usdcUsd: number | null;
  /** Local currency units per 1 USD, keyed by currency code. */
  perUsd: Record<string, number>;
  source: "coingecko" | "coingecko-cached" | "demo";
  fetchedAt: number | null;
  stale: boolean;
};

export const CURRENCIES = [
  { code: "USD", label: "US dollar", symbol: "$" },
  { code: "NGN", label: "Nigerian naira", symbol: "₦" },
  { code: "MXN", label: "Mexican peso", symbol: "$" },
  { code: "ZAR", label: "South African rand", symbol: "R" },
  { code: "INR", label: "Indian rupee", symbol: "₹" },
  { code: "IDR", label: "Indonesian rupiah", symbol: "Rp" },
  { code: "EUR", label: "Euro", symbol: "€" },
  { code: "GBP", label: "British pound", symbol: "£" },
  { code: "PHP", label: "Philippine peso", symbol: "₱" },
  { code: "KES", label: "Kenyan shilling", symbol: "KSh" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export function currencyInfo(code: string) {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

const VS_CURRENCIES = "usd,ngn,mxn,zar,inr,idr,eur,gbp,php,kes";

function parsePublic(body: unknown): PriceState | null {
  if (!body || typeof body !== "object") return null;
  const sol = (body as Record<string, Record<string, number>>).solana;
  if (!sol || typeof sol.usd !== "number") return null;
  const usdc = (body as Record<string, Record<string, number>>)["usd-coin"];
  const perUsd: Record<string, number> = {};
  for (const c of CURRENCIES) {
    const key = c.code.toLowerCase();
    if (typeof sol[key] === "number" && sol.usd > 0) {
      perUsd[c.code] = sol[key] / sol.usd;
    }
  }
  perUsd.USD = 1;
  return {
    solUsd: sol.usd,
    usdcUsd: usdc && typeof usdc.usd === "number" ? usdc.usd : 1,
    perUsd,
    source: "coingecko",
    fetchedAt: Date.now(),
    stale: false,
  };
}

export async function fetchPrices(signal?: AbortSignal): Promise<PriceState> {
  // 1. Server route (uses the Demo key when it exists). 404 on a static
  // host means no server route, so fall through to the public endpoint.
  try {
    const res = await fetch("/api/prices", { signal });
    if (res.ok) {
      const body = await res.json();
      const parsed = parsePublic(body);
      if (parsed) return parsed;
    }
  } catch {
    // Fall through to the public endpoint.
  }
  // 2. CoinGecko public no-key endpoint, straight from the browser.
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=solana,usd-coin&vs_currencies=${VS_CURRENCIES}`,
      { signal }
    );
    if (res.ok) {
      const body = await res.json();
      const parsed = parsePublic(body);
      if (parsed) return parsed;
    }
  } catch {
    // Fall through to demo.
  }
  // 3. Demo prices, clearly labelled. Never shown as live.
  return {
    solUsd: 57,
    usdcUsd: 1,
    perUsd: {
      USD: 1,
      NGN: 1357,
      MXN: 19.77,
      ZAR: 17.47,
      INR: 92.99,
      IDR: 18386,
      EUR: 0.924,
      GBP: 0.77,
      PHP: 58.5,
      KES: 129,
    },
    source: "demo",
    fetchedAt: null,
    stale: true,
  };
}

export function freshnessLabel(p: PriceState): string {
  if (p.source === "demo") return "Demo prices. Sample prices, not live.";
  if (p.stale) return "Prices are stale. Showing the last good price.";
  if (!p.fetchedAt) return "Prices by CoinGecko.";
  const secs = Math.max(0, Math.round((Date.now() - p.fetchedAt) / 1000));
  if (secs < 10) return "Prices by CoinGecko. Just now.";
  if (secs < 60) return `Prices by CoinGecko. ${secs}s ago.`;
  return `Prices by CoinGecko. ${Math.floor(secs / 60)}m ago.`;
}

// --- 7-day SOL sparkline, from CoinGecko market chart ---

export type SparklineState = {
  /** SOL price in USD, oldest to newest, one point per chunk of the week. */
  points: number[];
  source: "coingecko" | "demo";
  fetchedAt: number | null;
};

function demoSparkline(): SparklineState {
  // Smooth sample curve, clearly labelled demo, never shown as live.
  const base = 57;
  const pts: number[] = [];
  for (let i = 0; i < 28; i++) {
    pts.push(
      Math.round(
        (base + Math.sin(i / 4.5) * 3.2 + (i / 27) * 4.5 - 2) * 100
      ) / 100
    );
  }
  return { points: pts, source: "demo", fetchedAt: null };
}

function parseChart(body: unknown): SparklineState | null {
  if (!body || typeof body !== "object") return null;
  const raw = (body as Record<string, unknown>).prices;
  if (!Array.isArray(raw) || raw.length < 4) return null;
  const all = raw
    .map((p) => (Array.isArray(p) ? Number(p[1]) : NaN))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (all.length < 4) return null;
  // Thin to at most 28 points, evenly spaced.
  const step = Math.max(1, Math.floor(all.length / 28));
  const points: number[] = [];
  for (let i = 0; i < all.length; i += step) points.push(all[i]);
  if (points[points.length - 1] !== all[all.length - 1])
    points.push(all[all.length - 1]);
  return { points, source: "coingecko", fetchedAt: Date.now() };
}

export async function fetchSparkline(
  signal?: AbortSignal
): Promise<SparklineState> {
  // 1. Server route (uses the Demo key when it exists).
  try {
    const res = await fetch("/api/sparkline", { signal });
    if (res.ok) {
      const parsed = parseChart(await res.json());
      if (parsed) return parsed;
    }
  } catch {
    // Fall through to the public endpoint.
  }
  // 2. CoinGecko public no-key market chart, straight from the browser.
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/coins/solana/market_chart?vs_currency=usd&days=7",
      { signal }
    );
    if (res.ok) {
      const parsed = parseChart(await res.json());
      if (parsed) return parsed;
    }
  } catch {
    // Fall through to demo.
  }
  return demoSparkline();
}
