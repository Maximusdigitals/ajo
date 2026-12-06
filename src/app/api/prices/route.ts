// Server price route. Reads the CoinGecko Demo key from the environment
// (or .env.local in local dev) and never prints it or sends it to the
// client. The response carries prices only. On a static host this route
// does not exist, and the client falls back to CoinGecko's public
// no-key endpoint (see src/lib/prices.ts).
import { NextResponse } from "next/server";

const VS = "usd,ngn,mxn,zar,inr,idr,eur,gbp,php,kes";

export async function GET() {
  const key = process.env.COINGECKO_API_KEY;
  const headers: Record<string, string> = { accept: "application/json" };
  if (key) headers["x-cg-demo-api-key"] = key;
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=solana,usd-coin&vs_currencies=${VS}`,
      { headers, next: { revalidate: 30 } }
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
