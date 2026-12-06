// Share card: a clean card for a circle, ready to post to X. The
// card shows on screen and the copy button copies the share text.
// Nothing is posted from here.
"use client";

import { useState } from "react";
import type { Circle } from "../lib/circle";
import { potCoin, potUsdLive, totalRounds } from "../lib/circle";
import { coinAmount, money } from "../lib/format";
import type { PriceState } from "../lib/prices";
import { ghostBtn, GREEN, GREEN_SOFT } from "./ui";

export function shareText(circle: Circle, prices: PriceState, url: string): string {
  const pot = potUsdLive(circle, prices);
  return (
    `Join my circle on Ajo. ${circle.name}: ${coinAmount(potCoin(circle), circle.saveCoin)} ` +
    `(${money(pot, "USD")}) in the pot each week, ${circle.members.length} people, ` +
    `round ${Math.min(circle.currentRound, totalRounds(circle))} of ${totalRounds(circle)}. ` +
    `Save together, take turns. ${url}`
  );
}

export default function ShareCard({
  circle,
  prices,
}: {
  circle: Circle;
  prices: PriceState;
}) {
  const [copied, setCopied] = useState(false);
  const pot = potUsdLive(circle, prices);

  const copy = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.href.split("#")[0]}#circle-${circle.id}`
        : "";
    try {
      await navigator.clipboard.writeText(shareText(circle, prices, url));
    } catch {
      // Clipboard blocked. The text is still shown on screen.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section aria-label="Share this circle" style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 12px" }}>
        Share this circle
      </h2>
      <div
        data-testid="share-card"
        style={{
          background: GREEN_SOFT,
          borderRadius: 24,
          padding: 20,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: GREEN,
          }}
        >
          Ajo
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>
          {circle.name}
        </div>
        <div style={{ fontSize: 15, color: "#14201b", marginTop: 4 }}>
          Pot {coinAmount(potCoin(circle), circle.saveCoin)} ·{" "}
          {money(pot, "USD")} each week
        </div>
        <div style={{ fontSize: 15, color: "#14201b", marginTop: 2 }}>
          Round {Math.min(circle.currentRound, totalRounds(circle))} of{" "}
          {totalRounds(circle)} · {circle.members.length} people
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, marginTop: 10 }}>
          Join my circle on Ajo
        </div>
      </div>
      <p
        data-testid="share-text"
        style={{ fontSize: 14, lineHeight: 1.6, color: "#5c6b64", margin: "12px 0" }}
      >
        {shareText(circle, prices, "")}
      </p>
      <button data-testid="copy-share" onClick={copy} className="press" style={ghostBtn}>
        {copied ? "Copied. Ready to post to X." : "Copy share text"}
      </button>
    </section>
  );
}
