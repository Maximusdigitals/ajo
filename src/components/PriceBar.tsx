// Price bar. Shows SOL in USD and the source and freshness of the
// price, on every screen. Never shows demo prices as live.
"use client";

import { freshnessLabel, type PriceState } from "../lib/prices";
import { money } from "../lib/format";

export default function PriceBar({ prices }: { prices: PriceState }) {
  const sol = prices.solUsd === null ? "…" : money(prices.solUsd, "USD");
  return (
    <div
      data-testid="price-bar"
      style={{
        background: "#f7f8f6",
        borderBottom: "1px solid #e3e8e5",
        padding: "10px 20px",
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 600 }}>
        SOL {sol}
        {prices.source === "demo" ? " · Demo prices" : " · CoinGecko"}
      </div>
      <div style={{ fontSize: 12, color: "#5c6b64", marginTop: 2 }}>
        {freshnessLabel(prices)}
      </div>
    </div>
  );
}
