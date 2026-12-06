// 7-day SOL sparkline. A smooth line from CoinGecko's market chart,
// with the low, the high, and an honest live/demo label under it.
"use client";

import { motion } from "motion/react";
import { money } from "../lib/format";
import type { SparklineState } from "../lib/prices";

export default function Sparkline({ spark }: { spark: SparklineState }) {
  const pts = spark.points;
  if (pts.length < 2) {
    return (
      <div data-testid="sparkline" style={{ padding: "12px 0" }}>
        <div style={{ fontSize: 14, color: "#5c6b64" }}>
          Loading the 7 day SOL chart.
        </div>
      </div>
    );
  }
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const range = max - min || 1;
  const W = 320;
  const H = 72;
  const stepX = W / (pts.length - 1);
  const xy = pts.map((p, i) => [
    i * stepX,
    H - 8 - ((p - min) / range) * (H - 16),
  ]);
  const line = xy
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const change = ((pts[pts.length - 1] - pts[0]) / pts[0]) * 100;
  const up = change >= 0;
  return (
    <div data-testid="sparkline">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700 }}>SOL, last 7 days</div>
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: up ? "#0e6b4f" : "#a33",
          }}
        >
          {up ? "+" : ""}
          {change.toFixed(1)}% this week
        </div>
      </div>
      <motion.svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        style={{ display: "block", marginTop: 8 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        role="img"
        aria-label="SOL price over the last 7 days"
      >
        <path d={area} fill="#0e6b4f" opacity={0.07} />
        <motion.path
          d={line}
          fill="none"
          stroke="#0e6b4f"
          strokeWidth={2.5}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </motion.svg>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 13,
          color: "#5c6b64",
          marginTop: 4,
        }}
      >
        <span>
          Low {money(min, "USD")} · High {money(max, "USD")}
        </span>
        <span>
          {spark.source === "coingecko"
            ? "Live by CoinGecko"
            : "Demo chart. Sample prices, not live."}
        </span>
      </div>
    </div>
  );
}
