// Circle view. The pot, whose turn it is, who paid, who is next, and
// the full timeline of turns. Marking paid and paying the pot are
// demo actions: they move demo money only, and the screen says so.
"use client";

import { useState } from "react";
import {
  advanceRound,
  currentTurn,
  hasPaid,
  isFinished,
  markPaid,
  nextTurn,
  paidCount,
  potUsd,
  roundDate,
  totalRounds,
  type Circle,
} from "../lib/circle";
import { dayDate, inCurrency, money, plural, shortDate } from "../lib/format";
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
  minHeight: 44,
  borderRadius: 999,
  border: "1px solid #d5dbd7",
  background: "#fff",
  color: "#14201b",
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
  padding: "10px 16px",
};

export default function CircleView({
  circle,
  prices,
  onBack,
  onChange,
  onDelete,
}: {
  circle: Circle;
  prices: PriceState;
  onBack: () => void;
  onChange: (c: Circle) => void;
  onDelete: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [paidOut, setPaidOut] = useState(false);
  const pot = potUsd(circle);
  const potLocal = inCurrency(pot, circle.currency, prices.perUsd);
  const potSol = prices.solUsd ? pot / prices.solUsd : null;
  const turn = currentTurn(circle);
  const next = nextTurn(circle);
  const finished = isFinished(circle);
  const allPaid = paidCount(circle) === circle.members.length;

  const inviteText = `Join my savings circle on Ajo. ${circle.name}: ${money(
    circle.amountUsd,
    "USD"
  )} each week, ${circle.members.length} people, one person takes the pot of ${money(
    potLocal,
    circle.currency
  )} each week.`;

  const copyInvite = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.href.split("#")[0]}#circle-${circle.id}`
        : "";
    const text = `${inviteText} ${url}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard blocked. The text is still shown on screen.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const payPot = () => {
    setPaidOut(true);
  };

  const startNextRound = () => {
    onChange(advanceRound(circle));
    setPaidOut(false);
  };

  return (
    <div style={{ padding: "24px 20px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button
          data-testid="circle-back"
          onClick={onBack}
          style={{
            minHeight: 44,
            border: "none",
            background: "none",
            color: "#0e6b4f",
            fontWeight: 700,
            fontSize: 15,
            cursor: "pointer",
            padding: "10px 0",
          }}
        >
          Back
        </button>
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: "#0e6b4f",
            background: "#e6f2ec",
            borderRadius: 999,
            padding: "4px 10px",
          }}
        >
          Demo · No real money
        </span>
      </div>

      <h1 style={{ fontSize: 28, lineHeight: 1.2, margin: "4px 0 4px" }}>
        {circle.name}
      </h1>
      <p style={{ fontSize: 15, color: "#5c6b64", margin: "0 0 20px" }}>
        {circle.members.length} people · {money(circle.amountUsd, "USD")} each
        week · Weekly rounds
      </p>

      <div
        data-testid="pot-card"
        style={{
          background: "#0e6b4f",
          color: "#fff",
          borderRadius: 20,
          padding: "22px 18px",
          marginBottom: 20,
        }}
      >
        <div style={{ fontSize: 14, opacity: 0.85 }}>The pot each week</div>
        <div style={{ fontSize: 34, fontWeight: 800, marginTop: 4 }}>
          {money(potLocal, circle.currency)}
        </div>
        <div style={{ fontSize: 14, opacity: 0.85, marginTop: 4 }}>
          {money(pot, "USD")}
          {potSol !== null ? ` · about ${potSol.toFixed(2)} SOL` : ""}
        </div>
        <div style={{ fontSize: 14, marginTop: 12 }}>
          Round {Math.min(circle.currentRound, totalRounds(circle))} of{" "}
          {totalRounds(circle)}
        </div>
        <div
          style={{
            height: 6,
            background: "rgba(255,255,255,0.25)",
            borderRadius: 999,
            marginTop: 8,
          }}
        >
          <div
            style={{
              height: 6,
              width: `${Math.min(100, ((circle.currentRound - 1) / totalRounds(circle)) * 100)}%`,
              background: "#fff",
              borderRadius: 999,
            }}
          />
        </div>
      </div>

      {!finished && turn && (
        <div
          data-testid="turn-card"
          style={{
            border: "1px solid #e3e8e5",
            borderRadius: 16,
            padding: "18px 16px",
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 14, color: "#5c6b64" }}>
            {paidOut ? "Paid out this round" : "Takes the pot this round"}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
            {turn.name}
          </div>
          <div style={{ fontSize: 14, color: "#5c6b64", marginTop: 4 }}>
            Payout date: {shortDate(roundDate(circle, circle.currentRound))}
            {next ? ` · Next: ${next.name}` : " · Last round"}
          </div>
          {paidOut ? (
            <button
              data-testid="start-next-round"
              onClick={startNextRound}
              style={{ ...primaryBtn, marginTop: 16 }}
            >
              Start round {circle.currentRound + 1}
            </button>
          ) : (
            <button
              data-testid="pay-pot"
              onClick={payPot}
              disabled={!allPaid}
              style={{
                ...primaryBtn,
                marginTop: 16,
                opacity: allPaid ? 1 : 0.45,
                cursor: allPaid ? "pointer" : "default",
              }}
            >
              Give the pot to {turn.name}
            </button>
          )}
          {!allPaid && !paidOut && (
            <p style={{ fontSize: 13, color: "#5c6b64", margin: "10px 0 0" }}>
              Everyone needs to pay in first. {paidCount(circle)} of{" "}
              {circle.members.length} paid so far.
            </p>
          )}
        </div>
      )}

      {finished && (
        <div
          data-testid="finished-card"
          style={{
            border: "1px solid #e3e8e5",
            borderRadius: 16,
            padding: "18px 16px",
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800 }}>Circle complete.</div>
          <p style={{ fontSize: 15, lineHeight: 1.55, color: "#5c6b64", margin: "8px 0 0" }}>
            Everyone has had a turn. Every person put in{" "}
            {money(circle.amountUsd * totalRounds(circle), "USD")} in total and
            took home {money(pot, "USD")} once.
          </p>
        </div>
      )}

      <section aria-label="Who paid" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 10px" }}>
          Who paid this round
        </h2>
        {circle.members.map((m) => {
          const paid = hasPaid(circle, m.id);
          return (
            <div
              key={m.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #eef1ee",
                padding: "12px 0",
              }}
            >
              <span style={{ fontSize: 16 }}>{m.name}</span>
              {paid ? (
                <span
                  data-testid={`paid-${m.id}`}
                  style={{ fontSize: 14, fontWeight: 700, color: "#0e6b4f" }}
                >
                  Paid
                </span>
              ) : (
                <button
                  data-testid={`mark-paid-${m.id}`}
                  onClick={() => onChange(markPaid(circle, m.id))}
                  disabled={paidOut || finished}
                  style={{
                    ...ghostBtn,
                    minHeight: 44,
                    opacity: paidOut || finished ? 0.45 : 1,
                  }}
                >
                  Mark as paid
                </button>
              )}
            </div>
          );
        })}
      </section>

      <section aria-label="Turn timeline" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 10px" }}>
          Turn order
        </h2>
        {circle.members.map((m, i) => {
          const roundNo = i + 1;
          const done = roundNo < circle.currentRound || finished;
          const now = roundNo === circle.currentRound && !finished;
          return (
            <div
              key={m.id}
              data-testid={`turn-${i}`}
              style={{
                display: "flex",
                gap: 12,
                padding: "10px 0",
                borderBottom: "1px solid #eef1ee",
                opacity: done ? 0.6 : 1,
              }}
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  minWidth: 28,
                  borderRadius: 999,
                  background: now ? "#0e6b4f" : "#f7f8f6",
                  color: now ? "#fff" : "#14201b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {roundNo}
              </span>
              <div>
                <div style={{ fontSize: 15, fontWeight: now ? 700 : 400 }}>
                  {m.name}
                  {now ? " · this round" : ""}
                  {done ? " · done" : ""}
                </div>
                <div style={{ fontSize: 13, color: "#5c6b64" }}>
                  {dayDate(roundDate(circle, roundNo))} · takes{" "}
                  {money(potLocal, circle.currency)}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section aria-label="Invite friends" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 8px" }}>
          Invite friends
        </h2>
        <p
          data-testid="invite-text"
          style={{ fontSize: 14, lineHeight: 1.6, color: "#5c6b64", margin: "0 0 12px" }}
        >
          {inviteText}
        </p>
        <button data-testid="copy-invite" onClick={copyInvite} style={ghostBtn}>
          {copied ? "Copied. Send it to your friends." : "Copy invite"}
        </button>
      </section>

      <button
        data-testid="delete-circle"
        onClick={onDelete}
        style={{
          minHeight: 44,
          border: "none",
          background: "none",
          color: "#a33",
          fontWeight: 600,
          fontSize: 14,
          cursor: "pointer",
          padding: "10px 0",
        }}
      >
        Delete this circle
      </button>
      <p style={{ fontSize: 13, color: "#5c6b64", margin: "8px 0 0" }}>
        Demo money only. {plural(circle.members.length, "This circle is", "These circles are")}{" "}
        saved on this device.
      </p>
    </div>
  );
}
