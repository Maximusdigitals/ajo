// Home screen. Big type, lots of white space, one example circle,
// your circles, and past circles with who took the pot each round.
"use client";

import { motion } from "motion/react";
import type { Circle } from "../lib/circle";
import {
  isFinished,
  potCoin,
  potUsdLive,
  currentTurn,
  totalRounds,
  roundDate,
} from "../lib/circle";
import { coinAmount, inCurrency, money, shortDate } from "../lib/format";
import type { PriceState } from "../lib/prices";
import { card, GREEN, GREEN_SOFT, MUTED, primaryBtn, sectionTitle } from "./ui";

export default function HomeView({
  circles,
  prices,
  onCreate,
  onCreateTemplate,
  onOpen,
}: {
  circles: Circle[];
  prices: PriceState;
  onCreate: () => void;
  onCreateTemplate: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  const demo = circles.find((c) => c.id === "demo-circle");
  const mine = circles.filter((c) => c.id !== "demo-circle");
  const finished = circles.filter((c) => isFinished(c));
  const allHistory = circles.flatMap((c) =>
    c.history.map((h) => ({ circleName: c.name, ...h }))
  );
  const pot = demo ? potUsdLive(demo, prices) : 0;
  const potLocal = demo ? inCurrency(pot, demo.currency, prices.perUsd) : 0;

  return (
    <div style={{ padding: "32px 20px 40px" }}>
      <motion.p
        className="fade-up"
        style={{
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: GREEN,
          margin: "0 0 12px",
        }}
      >
        Ajo
      </motion.p>
      <motion.h1
        className="fade-up fade-up-1"
        style={{
          fontSize: 40,
          lineHeight: 1.1,
          letterSpacing: "-0.02em",
          margin: "0 0 12px",
        }}
      >
        Save together, take turns.
      </motion.h1>
      <motion.p
        className="fade-up fade-up-2"
        style={{ fontSize: 17, lineHeight: 1.55, color: MUTED, margin: "0 0 28px" }}
      >
        Everyone puts in the same amount each week. One person takes the
        whole pot each week, until everyone has had a turn.
      </motion.p>
      <motion.div className="fade-up fade-up-3">
        <button data-testid="create-circle" onClick={onCreate} className="press" style={primaryBtn}>
          Create a circle
        </button>
        <p
          style={{
            fontSize: 13,
            color: MUTED,
            textAlign: "center",
            margin: "12px 0 32px",
          }}
        >
          Demo. No real money moves.
        </p>
      </motion.div>

      {/* Quick templates */}
      <section aria-label="Start from a template" style={{ marginBottom: 32 }}>
        <h2 style={sectionTitle}>Start in one tap</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            { id: "trip", label: "Trip fund" },
            { id: "rent", label: "Rent" },
            { id: "phone", label: "New phone" },
            { id: "stock", label: "Business stock" },
          ].map((t) => (
            <button
              key={t.id}
              data-testid={`home-template-${t.id}`}
              onClick={() => onCreateTemplate(t.id)}
              className="press"
              style={{
                minHeight: 44,
                borderRadius: 999,
                border: "1px solid #d5dbd7",
                background: "#fff",
                fontWeight: 600,
                fontSize: 15,
                cursor: "pointer",
                padding: "10px 16px",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {demo && (
        <section aria-label="Example circle" style={{ marginBottom: 32 }}>
          <h2 style={sectionTitle}>See how it works</h2>
          <button
            data-testid="open-demo-circle"
            onClick={() => onOpen(demo.id)}
            className="press"
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              background: "#f7f8f6",
              border: "1px solid #e3e8e5",
              borderRadius: 24,
              padding: "20px 18px",
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 800 }}>{demo.name}</div>
            <div style={{ fontSize: 15, color: MUTED, marginTop: 6, lineHeight: 1.5 }}>
              {demo.members.length} people ·{" "}
              {coinAmount(demo.amountCoin, demo.saveCoin)} each week · Pot{" "}
              {money(potLocal, demo.currency)}
            </div>
            <div style={{ fontSize: 15, color: MUTED, marginTop: 4 }}>
              Round {demo.currentRound} of {totalRounds(demo)} ·{" "}
              {currentTurn(demo)?.name} takes the pot ·{" "}
              {shortDate(roundDate(demo, demo.currentRound))}
            </div>
            <div
              style={{
                display: "inline-block",
                marginTop: 12,
                fontSize: 12,
                fontWeight: 700,
                color: GREEN,
                background: GREEN_SOFT,
                borderRadius: 999,
                padding: "4px 10px",
              }}
            >
              Demo circle
            </div>
          </button>
        </section>
      )}

      {mine.length > 0 && (
        <section aria-label="Your circles" style={{ marginBottom: 32 }}>
          <h2 style={sectionTitle}>Your circles</h2>
          {mine.map((c) => {
            const cPot = potUsdLive(c, prices);
            return (
              <button
                key={c.id}
                data-testid={`open-circle-${c.id}`}
                onClick={() => onOpen(c.id)}
                className="press"
                style={{
                  ...card,
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: 18,
                  marginBottom: 10,
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: 17, fontWeight: 800 }}>{c.name}</div>
                <div style={{ fontSize: 14, color: MUTED, marginTop: 4 }}>
                  {c.members.length} people ·{" "}
                  {coinAmount(c.amountCoin, c.saveCoin)} each week · Round{" "}
                  {Math.min(c.currentRound, totalRounds(c))} of {totalRounds(c)} ·{" "}
                  Pot {coinAmount(potCoin(c), c.saveCoin)} ({money(cPot, "USD")})
                </div>
                <div style={{ fontSize: 13, color: GREEN, fontWeight: 700, marginTop: 6 }}>
                  Saves in {c.saveCoin} ·{" "}
                  {prices.source === "demo"
                    ? "Demo prices"
                    : c.saveCoin === "SOL"
                      ? `SOL ${prices.solUsd ? money(prices.solUsd, "USD") : "…"} by CoinGecko`
                      : `USDC ${prices.usdcUsd ? money(prices.usdcUsd, "USD") : "…"} by CoinGecko`}
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* Past circles and history */}
      {(finished.length > 0 || allHistory.length > 0) && (
        <section aria-label="Past circles" style={{ marginBottom: 32 }}>
          <h2 style={sectionTitle}>Past circles</h2>
          <div data-testid="history-section">
            {finished.map((c) => (
              <div
                key={c.id}
                data-testid={`finished-${c.id}`}
                style={{ ...card, padding: 18, marginBottom: 10 }}
              >
                <div style={{ fontSize: 16, fontWeight: 800 }}>{c.name}</div>
                <div style={{ fontSize: 14, color: MUTED, marginTop: 4 }}>
                  Finished. Everyone had a turn. Pot{" "}
                  {coinAmount(potCoin(c), c.saveCoin)} each week.
                </div>
              </div>
            ))}
            {allHistory.map((h, i) => (
              <div
                key={`${h.circleName}-${h.round}-${i}`}
                data-testid="history-entry"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  borderBottom: "1px solid #eef1ee",
                  padding: "12px 0",
                  fontSize: 15,
                }}
              >
                <span>
                  {h.circleName}: round {h.round}, {h.memberName} took the pot
                </span>
                <span style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                  {coinAmount(h.potCoin, h.coin)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-label="How it works" style={{ marginBottom: 32 }}>
        <h2 style={sectionTitle}>How it works</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            "Start a circle. Pick your people, your amount, and your day.",
            "Everyone pays in each week, in SOL or USDC.",
            "One person takes the pot. Then the next, until everyone has had a turn.",
          ].map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <span
                style={{
                  width: 28,
                  height: 28,
                  minWidth: 28,
                  borderRadius: 999,
                  background: GREEN_SOFT,
                  color: GREEN,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                {i + 1}
              </span>
              <span style={{ fontSize: 15, lineHeight: 1.6, paddingTop: 3 }}>{step}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Around the world">
        <h2 style={sectionTitle}>The same idea, everywhere</h2>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: MUTED, margin: 0 }}>
          The same system has a different name in every place. Tanda in
          Mexico. Stokvel in South Africa. Chit fund in India. Hui in
          China. Arisan in Indonesia. Susu and Ajo in West Africa and the
          Caribbean. Hundreds of millions of people save this way, in over
          90 countries.
        </p>
      </section>
    </div>
  );
}
