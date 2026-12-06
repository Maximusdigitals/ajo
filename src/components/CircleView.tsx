// Circle view. The pot as a big animated number with a progress ring,
// whose turn it is, reminders and countdown, who paid, the full turn
// timeline with avatars, a 7-day SOL sparkline, a share card, and
// past payouts. Marking paid and paying the pot are demo actions:
// they move demo money only, and the screen says so.
"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  advanceRound,
  currentTurn,
  hasPaid,
  isFinished,
  markPaid,
  nextTurn,
  paidCount,
  potCoin,
  potUsdLive,
  roundDate,
  totalRounds,
  unpaidMembers,
  type Circle,
  type Member,
  type OnchainRecord,
  type PayoutRecord,
} from "../lib/circle";
import { buildMemo, explorerTxUrl, sendContributionMemo } from "../lib/solana";
import {
  coinAmount,
  dayDate,
  daysUntil,
  inCurrency,
  initials,
  money,
  plural,
  shortDate,
} from "../lib/format";
import type { PriceState } from "../lib/prices";
import { useSparkline } from "../lib/usePrices";
import ProgressRing from "./ProgressRing";
import PotCounter from "./PotCounter";
import Sparkline from "./Sparkline";
import ShareCard from "./ShareCard";
import {
  card,
  demoPill,
  ghostBtn,
  GREEN,
  GREEN_SOFT,
  MUTED,
  primaryBtn,
} from "./ui";

function Avatar({
  name,
  paid,
  current,
}: {
  name: string;
  paid?: boolean;
  current?: boolean;
}) {
  return (
    <span
      style={{
        width: 44,
        height: 44,
        minWidth: 44,
        borderRadius: 999,
        background: paid ? GREEN : current ? GREEN_SOFT : "#f7f8f6",
        color: paid ? "#fff" : GREEN,
        border: current ? `2px solid ${GREEN}` : "1px solid #e3e8e5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 14,
        fontWeight: 800,
        flexShrink: 0,
      }}
    >
      {paid ? "✓" : initials(name)}
    </span>
  );
}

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
  const spark = useSparkline();
  // Latest circle, so the async memo write (seconds long) updates
  // the record on the circle as it stands when it finishes, not the
  // one from when the button was tapped.
  const circleRef = useRef(circle);
  useEffect(() => {
    circleRef.current = circle;
  }, [circle]);

  const patchRecord = (
    latest: Circle,
    round: number,
    memberId: string,
    patch: Partial<OnchainRecord>,
    from: OnchainRecord["status"] = "pending"
  ): Circle => {
    const found = latest.onchain.some(
      (r) => r.memberId === memberId && r.round === round && r.status === from
    );
    if (found) {
      return {
        ...latest,
        onchain: latest.onchain.map((r) =>
          r.memberId === memberId && r.round === round && r.status === from
            ? { ...r, ...patch }
            : r
        ),
      };
    }
    return latest;
  };

  /** Replace the pending record for this member+round, or append it
      if the pending write had not landed yet when the memo finished. */
  const upsertRecord = (latest: Circle, rec: OnchainRecord): Circle => {
    const i = latest.onchain.findIndex(
      (r) =>
        r.memberId === rec.memberId &&
        r.round === rec.round &&
        r.status === "pending"
    );
    if (i >= 0) {
      const next = [...latest.onchain];
      next[i] = rec;
      return { ...latest, onchain: next };
    }
    return { ...latest, onchain: [...latest.onchain, rec] };
  };

  const writeMemo = async (base: Circle, m: Member, round: number) => {
    const memo = buildMemo(base, m, round);
    const pending: OnchainRecord = {
      memberId: m.id,
      memberName: m.name,
      round,
      memo,
      signature: null,
      status: "pending",
      date: new Date().toISOString().slice(0, 10),
    };
    onChange({ ...base, onchain: [...base.onchain, pending] });
    try {
      const { signature } = await sendContributionMemo(base, m, round);
      onChange(
        upsertRecord(circleRef.current, { ...pending, status: "confirmed", signature })
      );
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Devnet record failed.";
      onChange(
        upsertRecord(circleRef.current, { ...pending, status: "failed", error: msg })
      );
    }
  };

  /** Mark paid on screen at once, then write the devnet memo receipt. */
  const markPaidAndRecord = (m: Member) => {
    const cur = circleRef.current;
    if (hasPaid(cur, m.id) || paidOut || finished) return;
    const next = markPaid(cur, m.id);
    onChange(next);
    void writeMemo(next, m, next.currentRound);
  };

  const retryMemo = (record: OnchainRecord) => {
    const m = circleRef.current.members.find((x) => x.id === record.memberId);
    if (!m) return;
    onChange(
      patchRecord(
        circleRef.current,
        record.round,
        record.memberId,
        {
          status: "pending",
          error: undefined,
        },
        "failed"
      )
    );
    void (async () => {
      try {
        const { signature } = await sendContributionMemo(
          circleRef.current,
          m,
          record.round
        );
        onChange(
          upsertRecord(circleRef.current, {
            ...record,
            status: "confirmed",
            signature,
            error: undefined,
          })
        );
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Devnet record failed.";
        onChange(
          upsertRecord(circleRef.current, {
            ...record,
            status: "failed",
            error: msg,
          })
        );
      }
    })();
  };
  const pot = potUsdLive(circle, prices);
  const potLocal = inCurrency(pot, circle.currency, prices.perUsd);
  const potSol = prices.solUsd ? pot / prices.solUsd : null;
  const turn = currentTurn(circle);
  const next = nextTurn(circle);
  const finished = isFinished(circle);
  const allPaid = paidCount(circle) === circle.members.length;
  const unpaid = unpaidMembers(circle);
  const due = finished ? null : roundDate(circle, circle.currentRound);
  const daysLeft = due ? daysUntil(due) : null;

  const inviteText = `Join my savings circle on Ajo. ${circle.name}: ${coinAmount(circle.amountCoin, circle.saveCoin)} each week, ${circle.members.length} people, one person takes the pot of ${coinAmount(potCoin(circle), circle.saveCoin)} each week.`;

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
    if (!turn) return;
    const record: PayoutRecord = {
      round: circle.currentRound,
      memberId: turn.id,
      memberName: turn.name,
      potCoin: potCoin(circle),
      coin: circle.saveCoin,
      potUsd: pot,
      date: new Date().toISOString().slice(0, 10),
    };
    onChange({ ...circle, history: [...circle.history, record] });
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
          className="press"
          style={{
            minHeight: 44,
            minWidth: 44,
            border: "none",
            background: "none",
            color: GREEN,
            fontWeight: 700,
            fontSize: 15,
            cursor: "pointer",
            padding: "10px 0",
          }}
        >
          Back
        </button>
        <span style={demoPill}>Demo · No real money</span>
      </div>

      <motion.h1
        className="fade-up"
        style={{ fontSize: 32, lineHeight: 1.15, letterSpacing: "-0.02em", margin: "8px 0 4px" }}
      >
        {circle.name}
      </motion.h1>
      <p style={{ fontSize: 15, color: MUTED, margin: "0 0 20px" }}>
        {circle.members.length} people ·{" "}
        {coinAmount(circle.amountCoin, circle.saveCoin)} each week · Weekly
        rounds · Saves in {circle.saveCoin}
      </p>

      {/* Pot card: animated number + progress ring */}
      <motion.div
        data-testid="pot-card"
        className="fade-up fade-up-1"
        style={{ ...card, marginBottom: 16 }}
      >
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, color: MUTED }}>The pot each week</div>
            <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-0.02em", marginTop: 4 }}>
              <PotCounter
                value={potLocal}
                format={(n) => money(n, circle.currency)}
              />
            </div>
            <div style={{ fontSize: 14, color: MUTED, marginTop: 4 }}>
              {coinAmount(potCoin(circle), circle.saveCoin)} · {money(pot, "USD")}
              {potSol !== null && circle.saveCoin !== "SOL"
                ? ` · about ${potSol.toFixed(2)} SOL`
                : ""}
            </div>
            <div style={{ fontSize: 14, marginTop: 10 }}>
              Round {Math.min(circle.currentRound, totalRounds(circle))} of{" "}
              {totalRounds(circle)} · {paidCount(circle)} of{" "}
              {circle.members.length} paid this round
            </div>
          </div>
          <ProgressRing round={circle.currentRound} total={totalRounds(circle)} />
        </div>
        <div style={{ fontSize: 13, color: MUTED, marginTop: 12 }}>
          {circle.saveCoin === "SOL"
            ? prices.source === "demo"
              ? `Demo SOL price ${prices.solUsd ? money(prices.solUsd, "USD") : "…"}. Sample prices, not live. The pot moves with the SOL price.`
              : `SOL price ${prices.solUsd ? money(prices.solUsd, "USD") : "…"} by CoinGecko. The pot moves with the SOL price.`
            : prices.source === "demo"
              ? `Demo USDC price ${prices.usdcUsd ? money(prices.usdcUsd, "USD") : "…"}. Sample prices, not live. USDC stays near $1.`
              : `USDC price ${prices.usdcUsd ? money(prices.usdcUsd, "USD") : "…"} by CoinGecko. USDC stays near $1.`}
        </div>
      </motion.div>

      {/* Reminders and countdown */}
      {!finished && due && (
        <motion.div
          data-testid="reminders"
          className="fade-up fade-up-2"
          style={{ ...card, background: "#f7f8f6", marginBottom: 16 }}
        >
          <div style={{ fontSize: 15, fontWeight: 700 }}>Next payment</div>
          <div style={{ fontSize: 15, color: MUTED, marginTop: 4 }}>
            {daysLeft !== null && daysLeft > 0
              ? `${daysLeft} ${plural(daysLeft, "day", "days")} left. Due ${dayDate(due)}.`
              : daysLeft === 0
                ? `Due today, ${dayDate(due)}.`
                : `Due ${dayDate(due)}.`}
          </div>
          {unpaid.length > 0 ? (
            <div style={{ fontSize: 15, marginTop: 8 }}>
              Still to pay this round: {unpaid.map((m) => m.name).join(", ")}.
              Send them a nudge before {dayDate(due)}.
            </div>
          ) : (
            <div style={{ fontSize: 15, marginTop: 8 }}>
              Everyone has paid. Ready to give the pot to {turn?.name}.
            </div>
          )}
        </motion.div>
      )}

      {/* Sparkline */}
      <motion.div className="fade-up fade-up-2" style={{ ...card, marginBottom: 16 }}>
        <Sparkline spark={spark} />
      </motion.div>

      {!finished && turn && (
        <div
          data-testid="turn-card"
          style={{ ...card, marginBottom: 16 }}
        >
          <div style={{ fontSize: 14, color: MUTED }}>
            {paidOut ? "Paid out this round" : "Takes the pot this round"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
            <Avatar name={turn.name} current />
            <div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{turn.name}</div>
              <div style={{ fontSize: 14, color: MUTED }}>
                Payout date: {shortDate(roundDate(circle, circle.currentRound))}
                {next ? ` · Next: ${next.name}` : " · Last round"}
              </div>
            </div>
          </div>
          {paidOut ? (
            <button
              data-testid="start-next-round"
              onClick={startNextRound}
              className="press"
              style={{ ...primaryBtn, marginTop: 16 }}
            >
              Start round {circle.currentRound + 1}
            </button>
          ) : (
            <button
              data-testid="pay-pot"
              onClick={payPot}
              disabled={!allPaid}
              className="press"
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
            <p style={{ fontSize: 13, color: MUTED, margin: "10px 0 0" }}>
              Everyone needs to pay in first. {paidCount(circle)} of{" "}
              {circle.members.length} paid so far.
            </p>
          )}
        </div>
      )}

      {finished && (
        <div
          data-testid="finished-card"
          style={{ ...card, marginBottom: 16 }}
        >
          <div style={{ fontSize: 20, fontWeight: 800 }}>Circle complete.</div>
          <p style={{ fontSize: 15, lineHeight: 1.55, color: MUTED, margin: "8px 0 0" }}>
            Everyone has had a turn. Every person put in{" "}
            {coinAmount(circle.amountCoin * totalRounds(circle), circle.saveCoin)}{" "}
            in total and took home {coinAmount(potCoin(circle), circle.saveCoin)} once.
          </p>
        </div>
      )}

      <section aria-label="Who paid" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 12px" }}>
          Who paid this round
        </h2>
        {circle.members.map((m) => {
          const paid = hasPaid(circle, m.id);
          const isTurn = turn?.id === m.id && !finished;
          return (
            <div
              key={m.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                borderBottom: "1px solid #eef1ee",
                padding: "12px 0",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <Avatar name={m.name} paid={paid} current={isTurn && !paid} />
                <span style={{ fontSize: 16, fontWeight: isTurn ? 700 : 400 }}>
                  {m.name}
                  {isTurn ? " · takes the pot" : ""}
                </span>
              </div>
              {paid ? (
                <span
                  data-testid={`paid-${m.id}`}
                  style={{ fontSize: 14, fontWeight: 700, color: GREEN }}
                >
                  Paid ✓
                </span>
              ) : (
                <button
                  data-testid={`mark-paid-${m.id}`}
                  onClick={() => markPaidAndRecord(m)}
                  disabled={paidOut || finished}
                  className="press"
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

      {/* Turn timeline: clean vertical flow with avatars */}
      <section aria-label="Turn timeline" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 12px" }}>
          Turn order
        </h2>
        <div data-testid="turn-timeline">
          {circle.members.map((m, i) => {
            const roundNo = i + 1;
            const done = roundNo < circle.currentRound || finished;
            const now = roundNo === circle.currentRound && !finished;
            const paidRound = done || (now && hasPaid(circle, m.id));
            return (
              <div
                key={m.id}
                data-testid={`turn-${i}`}
                style={{ display: "flex", gap: 12, position: "relative" }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <Avatar name={m.name} paid={done} current={now} />
                  {i < circle.members.length - 1 && (
                    <div
                      style={{
                        width: 2,
                        flex: 1,
                        minHeight: 18,
                        background: done ? GREEN : "#e3e8e5",
                      }}
                    />
                  )}
                </div>
                <div
                  style={{
                    padding: "10px 0 18px",
                    opacity: done && !now ? 0.65 : 1,
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: now ? 700 : 400 }}>
                    {m.name}
                    {now ? " · this round" : ""}
                    {done ? " · done" : ""}
                  </div>
                  <div style={{ fontSize: 14, color: MUTED, marginTop: 2 }}>
                    Round {roundNo} · {dayDate(roundDate(circle, roundNo))} ·
                    takes {coinAmount(potCoin(circle), circle.saveCoin)}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: paidRound ? GREEN : MUTED,
                      marginTop: 2,
                    }}
                  >
                    {paidRound ? "Paid ✓" : "Not paid yet"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Past payouts in this circle */}
      {circle.history.length > 0 && (
        <section aria-label="Past payouts" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 12px" }}>
            Past payouts
          </h2>
          {circle.history.map((h, i) => (
            <div
              key={`${h.round}-${i}`}
              data-testid={`history-entry-${h.round}`}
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
                Round {h.round}: {h.memberName} took the pot
              </span>
              <span style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                {coinAmount(h.potCoin, h.coin)}
              </span>
            </div>
          ))}
        </section>
      )}

      {/* Devnet records: public memo receipts, not payments */}
      {circle.onchain.length > 0 && (
        <section aria-label="Devnet records" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 4px" }}>
            Onchain records
          </h2>
          <p style={{ fontSize: 14, color: MUTED, margin: "0 0 12px" }}>
            Devnet record. No real money moves. Each payment is written
            to Solana devnet as a memo, so anyone can check it.
          </p>
          <div data-testid="devnet-records">
            {circle.onchain.map((r, i) => (
              <div
                key={`${r.memberId}-${r.round}-${i}`}
                data-testid={`devnet-record-${r.memberId}`}
                style={{
                  borderBottom: "1px solid #eef1ee",
                  padding: "12px 0",
                  fontSize: 15,
                }}
              >
                <div style={{ fontWeight: 700 }}>
                  {r.memberName} · Round {r.round}
                </div>
                <div style={{ fontSize: 13, color: MUTED, marginTop: 2, wordBreak: "break-all" }}>
                  {r.memo}
                </div>
                {r.status === "pending" && (
                  <div data-testid={`devnet-pending-${r.memberId}`} style={{ fontSize: 14, marginTop: 4 }}>
                    Writing devnet record.
                  </div>
                )}
                {r.status === "confirmed" && r.signature && (
                  <div style={{ fontSize: 14, marginTop: 4 }}>
                    <span style={{ color: GREEN, fontWeight: 700 }}>
                      Recorded on devnet ✓
                    </span>{" "}
                    <a
                      data-testid={`explorer-link-${r.memberId}`}
                      href={explorerTxUrl(r.signature)}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: GREEN, fontWeight: 700 }}
                    >
                      View on Solana Explorer
                    </a>
                  </div>
                )}
                {r.status === "failed" && (
                  <div style={{ marginTop: 4 }}>
                    <div style={{ fontSize: 14 }}>
                      Devnet record failed. The payment is still marked paid
                      on this device.
                      {r.error ? ` (${r.error})` : ""}
                    </div>
                    <button
                      data-testid={`retry-memo-${r.memberId}`}
                      onClick={() => retryMemo(r)}
                      className="press"
                      style={{ ...ghostBtn, marginTop: 8 }}
                    >
                      Try the devnet record again
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <ShareCard circle={circle} prices={prices} />

      <section aria-label="Invite friends" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 8px" }}>
          Invite friends
        </h2>
        <p
          data-testid="invite-text"
          style={{ fontSize: 14, lineHeight: 1.6, color: MUTED, margin: "0 0 12px" }}
        >
          {inviteText}
        </p>
        <button data-testid="copy-invite" onClick={copyInvite} className="press" style={ghostBtn}>
          {copied ? "Copied. Send it to your friends." : "Copy invite"}
        </button>
      </section>

      <button
        data-testid="delete-circle"
        onClick={onDelete}
        className="press"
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
      <p style={{ fontSize: 13, color: MUTED, margin: "8px 0 0" }}>
        Demo money only.{" "}
        {plural(circle.members.length, "This circle is", "These circles are")}{" "}
        saved on this device.
      </p>
    </div>
  );
}
