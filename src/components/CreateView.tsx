// Create a circle. Templates first, then the coin you save in
// (SOL or USDC, both priced live by CoinGecko), people, amount,
// currency, start date. Shows the pot in that coin plus local
// currency and USD, in plain words, before anything is saved.
"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  MAX_MEMBERS,
  MIN_MEMBERS,
  newId,
  TEMPLATES,
  validateCircle,
  type Circle,
  type SaveCoin,
  type CircleTemplate,
} from "../lib/circle";
import { CURRENCIES, currencyInfo, type PriceState } from "../lib/prices";
import { coinAmount, inCurrency, money } from "../lib/format";
import {
  card,
  demoLine,
  GREEN,
  GREEN_SOFT,
  inputStyle,
  label,
  MUTED,
  primaryBtn,
} from "./ui";

const chipBtn: React.CSSProperties = {
  minHeight: 44,
  minWidth: 44,
  borderRadius: 999,
  border: "1px solid #d5dbd7",
  background: "#fff",
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
  padding: "8px 14px",
};

const SOL_PRESETS = [0.1, 0.25, 0.5, 1, 2];
const USDC_PRESETS = [5, 10, 25, 50, 100];

export default function CreateView({
  prices,
  initialTemplate,
  onBack,
  onSave,
}: {
  prices: PriceState;
  initialTemplate?: string;
  onBack: () => void;
  onSave: (circle: Circle) => void;
}) {
  const startTemplate: CircleTemplate | undefined = initialTemplate
    ? TEMPLATES.find((t) => t.id === initialTemplate)
    : undefined;
  const [name, setName] = useState(startTemplate?.name ?? "");
  const [names, setNames] = useState<string[]>(() =>
    Array.from({ length: startTemplate?.memberCount ?? 4 }, () => "")
  );
  const [saveCoin, setSaveCoin] = useState<SaveCoin>(
    startTemplate?.saveCoin ?? "USDC"
  );
  const [amountCoin, setAmountCoin] = useState<number>(
    startTemplate?.amountCoin ?? 25
  );
  const [currency, setCurrency] = useState(startTemplate?.currency ?? "USD");
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(
    startTemplate?.id ?? null
  );

  const members = useMemo(
    () => names.map((n) => n.trim()).filter(Boolean),
    [names]
  );
  const coinPrice = saveCoin === "SOL" ? prices.solUsd : prices.usdcUsd;
  const amountUsd = coinPrice ? amountCoin * coinPrice : amountCoin;
  const potCoin = amountCoin * Math.max(members.length, 1);
  const potUsd = amountUsd * Math.max(members.length, 1);
  const potLocal = inCurrency(potUsd, currency, prices.perUsd);
  const potSol = prices.solUsd ? potUsd / prices.solUsd : null;
  const amountLocal = inCurrency(amountUsd, currency, prices.perUsd);
  const presets = saveCoin === "SOL" ? SOL_PRESETS : USDC_PRESETS;

  const applyTemplate = (t: CircleTemplate) => {
    setActiveTemplate(t.id);
    setName(t.name);
    setSaveCoin(t.saveCoin);
    setAmountCoin(t.amountCoin);
    setCurrency(t.currency);
    setNames(Array.from({ length: t.memberCount }, () => ""));
    setErrors([]);
  };

  const pickCoin = (coin: SaveCoin) => {
    setSaveCoin(coin);
    setAmountCoin(coin === "SOL" ? 0.5 : 25);
    setActiveTemplate(null);
  };

  const setNameAt = (i: number, v: string) => {
    setNames((prev) => prev.map((n, j) => (j === i ? v : n)));
  };

  const save = () => {
    const problems = validateCircle({ name, amountUsd, members });
    if (problems.length > 0) {
      setErrors(problems);
      return;
    }
    onSave({
      id: newId(),
      name: name.trim(),
      amountUsd,
      currency,
      schedule: "weekly",
      startDate,
      members: members.map((m) => ({ id: newId(), name: m })),
      createdAt: Date.now(),
      paidThisRound: [],
      currentRound: 1,
      demo: true,
      saveCoin,
      amountCoin,
      history: [],
      onchain: [],
    });
  };

  return (
    <div style={{ padding: "24px 20px 40px" }}>
      <button
        data-testid="create-back"
        onClick={onBack}
        className="press"
        style={{
          minHeight: 44,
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
      <motion.h1
        className="fade-up"
        style={{ fontSize: 32, lineHeight: 1.15, letterSpacing: "-0.02em", margin: "4px 0 8px" }}
      >
        Create a circle
      </motion.h1>
      <p style={{ fontSize: 16, lineHeight: 1.55, color: MUTED, margin: "0 0 24px" }}>
        Pick a starter, or start from scratch. Everyone puts in the same
        amount each week.
      </p>

      {errors.length > 0 && (
        <div
          role="alert"
          data-testid="create-errors"
          style={{
            background: "#fdf0ec",
            border: "1px solid #e8b4a5",
            borderRadius: 12,
            padding: "12px 14px",
            marginBottom: 20,
            fontSize: 14,
            lineHeight: 1.5,
          }}
        >
          {errors.map((e) => (
            <div key={e}>{e}</div>
          ))}
        </div>
      )}

      {/* Templates */}
      <section aria-label="Start from a template" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 12px" }}>
          Start from a template
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
          }}
        >
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              data-testid={`template-${t.id}`}
              onClick={() => applyTemplate(t)}
              aria-pressed={activeTemplate === t.id}
              className="press"
              style={{
                ...card,
                padding: 16,
                textAlign: "left",
                cursor: "pointer",
                borderColor: activeTemplate === t.id ? GREEN : "#e3e8e5",
                background: activeTemplate === t.id ? GREEN_SOFT : "#fff",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 800 }}>{t.label}</div>
              <div style={{ fontSize: 13, color: MUTED, marginTop: 4, lineHeight: 1.45 }}>
                {t.blurb}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: GREEN, marginTop: 8 }}>
                {coinAmount(t.amountCoin, t.saveCoin)} each · {t.memberCount} people
              </div>
            </button>
          ))}
        </div>
      </section>

      <div style={{ marginBottom: 20 }}>
        <label htmlFor="circle-name" style={label}>
          Name your circle
        </label>
        <input
          id="circle-name"
          data-testid="circle-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Our trip fund"
          style={inputStyle}
        />
      </div>

      {/* Save in SOL or USDC */}
      <div style={{ marginBottom: 20 }}>
        <span style={label}>What coin does your circle save in?</span>
        <div
          role="group"
          aria-label="Saving coin"
          style={{
            display: "flex",
            gap: 8,
            background: "#f7f8f6",
            borderRadius: 999,
            padding: 4,
          }}
        >
          {(["SOL", "USDC"] as SaveCoin[]).map((coin) => (
            <button
              key={coin}
              data-testid={`coin-${coin.toLowerCase()}`}
              onClick={() => pickCoin(coin)}
              aria-pressed={saveCoin === coin}
              className="press"
              style={{
                flex: 1,
                minHeight: 44,
                borderRadius: 999,
                border: "none",
                background: saveCoin === coin ? GREEN : "transparent",
                color: saveCoin === coin ? "#fff" : "#14201b",
                fontWeight: 700,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              {coin}
            </button>
          ))}
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: "8px 0 0", lineHeight: 1.5 }}>
          {prices.source === "demo"
            ? `Demo ${saveCoin} price right now, sample prices, not live. ${saveCoin === "SOL" ? "The pot moves with the SOL price." : "USDC stays near $1, so the pot stays steady."}`
            : saveCoin === "SOL"
              ? `SOL is priced live by CoinGecko${prices.solUsd ? ` at ${money(prices.solUsd, "USD")}` : ""}. The pot moves with the SOL price.`
              : `USDC is priced live by CoinGecko${prices.usdcUsd ? ` at ${money(prices.usdcUsd, "USD")}` : ""}. USDC stays near $1, so the pot stays steady.`}
        </p>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={label}>Who is in it? ({MIN_MEMBERS} to {MAX_MEMBERS} people)</label>
        {names.map((n, i) => (
          <input
            key={i}
            data-testid={`member-${i}`}
            value={n}
            onChange={(e) => setNameAt(i, e.target.value)}
            placeholder={`Person ${i + 1}`}
            style={{ ...inputStyle, marginBottom: 8 }}
          />
        ))}
        <div style={{ display: "flex", gap: 8 }}>
          {names.length < MAX_MEMBERS && (
            <button
              data-testid="add-member"
              onClick={() => setNames((p) => [...p, ""])}
              className="press"
              style={chipBtn}
            >
              Add a person
            </button>
          )}
          {names.length > MIN_MEMBERS && (
            <button
              data-testid="remove-member"
              onClick={() => setNames((p) => p.slice(0, -1))}
              className="press"
              style={chipBtn}
            >
              Remove last
            </button>
          )}
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: "8px 0 0" }}>
          The order you list people in is the order they take the pot.
          The first person listed takes the pot first.
        </p>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label htmlFor="amount" style={label}>
          How much {saveCoin} does each person put in each week?
        </label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          {presets.map((p) => (
            <button
              key={p}
              data-testid={`amount-${p}`}
              onClick={() => setAmountCoin(p)}
              aria-pressed={amountCoin === p}
              className="press"
              style={{
                ...chipBtn,
                background: amountCoin === p ? GREEN : "#fff",
                color: amountCoin === p ? "#fff" : "#14201b",
                borderColor: amountCoin === p ? GREEN : "#d5dbd7",
              }}
            >
              {saveCoin === "SOL" ? `${p} SOL` : `$${p}`}
            </button>
          ))}
        </div>
        <input
          id="amount"
          data-testid="amount-input"
          type="number"
          min={0.01}
          step={saveCoin === "SOL" ? 0.05 : 1}
          value={amountCoin}
          onChange={(e) => setAmountCoin(Number(e.target.value))}
          style={inputStyle}
        />
      </div>

      <div style={{ marginBottom: 20 }}>
        <label htmlFor="currency" style={label}>
          What currency do you think in?
        </label>
        <select
          id="currency"
          data-testid="currency-select"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          style={inputStyle}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label} ({c.code})
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: 24 }}>
        <label htmlFor="start-date" style={label}>
          When does round 1 start?
        </label>
        <input
          id="start-date"
          data-testid="start-date"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          style={inputStyle}
        />
        <p style={{ fontSize: 13, color: MUTED, margin: "8px 0 0" }}>
          Rounds run weekly, on the same day each week.
        </p>
      </div>

      <div
        data-testid="pot-preview"
        style={{
          background: GREEN_SOFT,
          borderRadius: 24,
          padding: "20px 18px",
          marginBottom: 20,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: "#0a4d39" }}>
          The pot each week
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>
          {coinAmount(potCoin, saveCoin)}
        </div>
        <div style={{ fontSize: 15, marginTop: 4 }}>
          {money(potLocal, currency)} · {money(potUsd, "USD")}
          {potSol !== null && saveCoin !== "SOL" ? (
            <span style={{ fontSize: 14, color: "#0a4d39" }}>
              {" "}
              · about {potSol.toFixed(2)} SOL
            </span>
          ) : null}
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.55, marginTop: 6 }}>
          That is {coinAmount(amountCoin, saveCoin)} ({money(amountLocal, currency)})
          from each of {Math.max(members.length, 1)}{" "}
          {members.length === 1 ? "person" : "people"}. On your turn, you take
          the whole {coinAmount(potCoin, saveCoin)}.
        </div>
        <div style={{ fontSize: 13, color: "#0a4d39", marginTop: 8 }}>
          {prices.source === "demo"
            ? `Demo prices right now. Sample prices, not live. SOL ${prices.solUsd ? money(prices.solUsd, "USD") : "…"} · USDC ${prices.usdcUsd ? money(prices.usdcUsd, "USD") : "…"}.`
            : `${currencyInfo(currency).label} amounts use live CoinGecko prices. SOL ${prices.solUsd ? money(prices.solUsd, "USD") : "…"} · USDC ${prices.usdcUsd ? money(prices.usdcUsd, "USD") : "…"} · CoinGecko`}
        </div>
      </div>

      <button data-testid="save-circle" onClick={save} className="press" style={primaryBtn}>
        Start this circle
      </button>
      <p style={demoLine}>Demo. No real money moves.</p>
    </div>
  );
}
