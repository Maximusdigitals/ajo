// Home screen. One line, one example, one big button.
"use client";

import type { Circle } from "../lib/circle";
import { potUsd, currentTurn, totalRounds, roundDate } from "../lib/circle";
import { money, inCurrency, shortDate } from "../lib/format";
import type { PriceState } from "../lib/prices";

const primaryBtn: React.CSSProperties = {
  display: "block",
  width: "100%",
  minHeight: 52,
  borderRadius: 999,
  border: "none",
  background: "#0e6b4f",
  color: "#fff",
  fontWeight: 700,
  fontSize: 17,
  cursor: "pointer",
};

const ghostBtn: React.CSSProperties = {
  display: "block",
  width: "100%",
  minHeight: 52,
  borderRadius: 999,
  border: "1px solid #e3e8e5",
  background: "#fff",
  color: "#14201b",
  fontWeight: 600,
  fontSize: 16,
  cursor: "pointer",
};

export default function HomeView({
  circles,
  prices,
  onCreate,
  onOpen,
}: {
  circles: Circle[];
  prices: PriceState;
  onCreate: () => void;
  onOpen: (id: string) => void;
}) {
  const demo = circles.find((c) => c.id === "demo-circle");
  const mine = circles.filter((c) => c.id !== "demo-circle");
  const pot = demo ? potUsd(demo) : 0;
  const potLocal = demo ? inCurrency(pot, demo.currency, prices.perUsd) : 0;
  const potSol =
    demo && prices.solUsd ? pot / prices.solUsd : null;

  return (
    <div style={{ padding: "28px 20px 40px" }}>
      <p
        style={{
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "#0e6b4f",
          margin: "0 0 12px",
        }}
      >
        Ajo
      </p>
      <h1
        style={{
          fontSize: 34,
          lineHeight: 1.15,
          letterSpacing: "-0.02em",
          margin: "0 0 12px",
        }}
      >
        Save together, take turns.
      </h1>
      <p style={{ fontSize: 17, lineHeight: 1.55, color: "#5c6b64", margin: "0 0 24px" }}>
        Everyone puts in the same amount each week. One person takes the
        whole pot each week, until everyone has had a turn.
      </p>
      <button data-testid="create-circle" onClick={onCreate} style={primaryBtn}>
        Create a circle
      </button>
      <p
        style={{
          fontSize: 13,
          color: "#5c6b64",
          textAlign: "center",
          margin: "12px 0 28px",
        }}
      >
        Demo. No real money moves.
      </p>

      {demo && (
        <section aria-label="Example circle">
          <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 10px" }}>
            See how it works
          </h2>
          <button
            data-testid="open-demo-circle"
            onClick={() => onOpen(demo.id)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              background: "#f7f8f6",
              border: "1px solid #e3e8e5",
              borderRadius: 16,
              padding: "18px 16px",
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 700 }}>{demo.name}</div>
            <div style={{ fontSize: 14, color: "#5c6b64", marginTop: 4 }}>
              {demo.members.length} people · {money(demo.amountUsd, "USD")} each
              week · Pot {money(potLocal, demo.currency)}
              {potSol !== null ? ` · about ${potSol.toFixed(2)} SOL` : ""}
            </div>
            <div style={{ fontSize: 14, color: "#5c6b64", marginTop: 4 }}>
              Round {demo.currentRound} of {totalRounds(demo)} ·{" "}
              {currentTurn(demo)?.name} takes the pot ·{" "}
              {shortDate(roundDate(demo, demo.currentRound))}
            </div>
            <div
              style={{
                display: "inline-block",
                marginTop: 10,
                fontSize: 12,
                fontWeight: 700,
                color: "#0e6b4f",
                background: "#e6f2ec",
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
        <section aria-label="Your circles" style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 10px" }}>
            Your circles
          </h2>
          {mine.map((c) => (
            <button
              key={c.id}
              data-testid={`open-circle-${c.id}`}
              onClick={() => onOpen(c.id)}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                background: "#fff",
                border: "1px solid #e3e8e5",
                borderRadius: 16,
                padding: "16px",
                marginBottom: 10,
                cursor: "pointer",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700 }}>{c.name}</div>
              <div style={{ fontSize: 14, color: "#5c6b64", marginTop: 4 }}>
                {c.members.length} people · {money(c.amountUsd, "USD")} each week
                · Round {c.currentRound} of {totalRounds(c)}
              </div>
            </button>
          ))}
        </section>
      )}

      <section aria-label="How it works" style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 12px" }}>
          How it works
        </h2>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 15, lineHeight: 1.6, color: "#14201b" }}>
          <li style={{ marginBottom: 8 }}>
            Start a circle. Pick your people, your amount, and your day.
          </li>
          <li style={{ marginBottom: 8 }}>Everyone pays in each week.</li>
          <li>One person takes the pot. Then the next, until everyone has had a turn.</li>
        </ol>
      </section>

      <section aria-label="Around the world" style={{ marginTop: 28 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 8px" }}>
          The same idea, everywhere
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: "#5c6b64", margin: 0 }}>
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
