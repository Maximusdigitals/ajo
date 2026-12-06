// Server sparkline route. 7-day SOL market chart from CoinGecko, with
// the Demo key when it exists. Never prints the key or sends it to the
// client. On a static host this route does not exist, and the client
// falls back to CoinGecko's public no-key endpoint (see src/lib/prices.ts).
import { NextResponse } from "next/server";

export async function GET() {
  const key = process.env.COINGECKO_API_KEY;
  const headers: Record<string, string> = { accept: "application/json" };
  if (key) headers["x-cg-demo-api-key"] = key;
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/coins/solana/market_chart?vs_currency=usd&days=7",
      { headers, next: { revalidate: 300 } }
    );
    if (!res.ok) {
      return NextResponse.json({ error: "coingecko unavailable" }, { status: 502 });
    }
    const body = await res.json();
    return NextResponse.json(body);
  } catch {
    return NextResponse.json({ error: "coingecko unavailable" }, { status: 502 });
  }
}
