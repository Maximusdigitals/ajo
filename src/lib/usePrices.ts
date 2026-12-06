// Live price hook. Polls every 30 seconds. Keeps the last good price
// and labels it stale if the fetch fails.
"use client";

import { useEffect, useRef, useState } from "react";
import {
  fetchPrices,
  fetchSparkline,
  type PriceState,
  type SparklineState,
} from "./prices";

const DEMO: PriceState = {
  solUsd: null,
  usdcUsd: null,
  perUsd: { USD: 1 },
  source: "demo",
  fetchedAt: null,
  stale: true,
};

export function usePrices(): PriceState {
  const [state, setState] = useState<PriceState>(DEMO);
  const lastGood = useRef<PriceState | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const next = await fetchPrices();
      if (!alive) return;
      if (next.source === "demo" && lastGood.current) {
        setState({ ...lastGood.current, stale: true, source: "coingecko-cached" });
      } else {
        if (next.source !== "demo") lastGood.current = next;
        setState(next);
      }
    };
    tick();
    const timer = setInterval(tick, 30000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  return state;
}

const SPARK_DEMO: SparklineState = {
  points: [],
  source: "demo",
  fetchedAt: null,
};

/** 7-day SOL chart, fetched once and refreshed every 5 minutes. */
export function useSparkline(): SparklineState {
  const [state, setState] = useState<SparklineState>(SPARK_DEMO);
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const next = await fetchSparkline();
      if (alive) setState(next);
    };
    tick();
    const timer = setInterval(tick, 300000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);
  return state;
}
