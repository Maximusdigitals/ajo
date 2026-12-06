// Live price ticker at the top of every screen. SOL and USDC from
// CoinGecko, with source and freshness labelled. Never shows demo
// prices as live.
"use client";

import { freshnessLabel, type PriceState } from "../lib/prices";
import { money } from "../lib/format";

export default function PriceBar({ prices }: { prices: PriceState }) {
  const sol = prices.solUsd === null ? "…" : money(prices.solUsd, "USD");
  const usdc =
    prices.usdcUsd === null ? "…" : money(prices.usdcUsd, "USD");
  return (
    <div
      data-testid="price-bar"
      style={{
        background: "#f7f8f6",
        borderBottom: "1px solid #e3e8e5",
        padding: "10px 20px",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 16,
          fontSize: 14,
          fontWeight: 600,
          flexWrap: "wrap",
        }}
      >
        <span data-testid="ticker-sol">SOL {sol}</span>
        <span data-testid="ticker-usdc">USDC {usdc}</span>
        <span style={{ color: "#5c6b64", fontWeight: 400 }}>
          {prices.source === "demo" ? "Demo prices" : "CoinGecko"}
        </span>
      </div>
      <div style={{ fontSize: 12, color: "#5c6b64", marginTop: 2 }}>
        {freshnessLabel(prices)}
      </div>
    </div>
  );
}
