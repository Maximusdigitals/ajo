// Create a circle. Name, people, amount, currency, start date.
// Shows the pot and what each person takes on their turn, in plain
// words, before anything is saved.
"use client";

import { useMemo, useState } from "react";
import {
  MAX_MEMBERS,
  MIN_MEMBERS,
  newId,
  validateCircle,
  type Circle,
} from "../lib/circle";
import { CURRENCIES, currencyInfo, type PriceState } from "../lib/prices";
import { inCurrency, money } from "../lib/format";

const input: React.CSSProperties = {
  width: "100%",
  minHeight: 48,
  borderRadius: 12,
  border: "1px solid #d5dbd7",
  padding: "10px 14px",
  fontSize: 16,
  background: "#fff",
  color: "#14201b",
};

const label: React.CSSProperties = {
  display: "block",
  fontSize: 14,
  fontWeight: 700,
  marginBottom: 6,
};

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

const PRESETS = [5, 10, 25, 50, 100];

export default function CreateView({
  prices,
  onBack,
  onSave,
}: {
  prices: PriceState;
  onBack: () => void;
  onSave: (circle: Circle) => void;
}) {
  const [name, setName] = useState("");
  const [names, setNames] = useState<string[]>(["", "", "", ""]);
  const [amount, setAmount] = useState(25);
  const [currency, setCurrency] = useState("USD");
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [errors, setErrors] = useState<string[]>([]);

  const members = useMemo(
    () => names.map((n) => n.trim()).filter(Boolean),
    [names]
  );
  const potUsd = amount * Math.max(members.length, 1);
  const potLocal = inCurrency(potUsd, currency, prices.perUsd);
  const potSol = prices.solUsd ? potUsd / prices.solUsd : null;
  const amountLocal = inCurrency(amount, currency, prices.perUsd);

  const setNameAt = (i: number, v: string) => {
    setNames((prev) => prev.map((n, j) => (j === i ? v : n)));
  };

  const save = () => {
    const problems = validateCircle({ name, amountUsd: amount, members });
    if (problems.length > 0) {
      setErrors(problems);
      return;
    }
    onSave({
      id: newId(),
      name: name.trim(),
      amountUsd: amount,
      currency,
      schedule: "weekly",
      startDate,
      members: members.map((m) => ({ id: newId(), name: m })),
      createdAt: Date.now(),
      paidThisRound: [],
      currentRound: 1,
      demo: true,
    });
  };

  return (
    <div style={{ padding: "24px 20px 40px" }}>
      <button
        data-testid="create-back"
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
      <h1 style={{ fontSize: 28, lineHeight: 1.2, margin: "4px 0 8px" }}>
        Create a circle
      </h1>
      <p style={{ fontSize: 15, lineHeight: 1.55, color: "#5c6b64", margin: "0 0 24px" }}>
        Pick your people, your amount, and your day. Everyone puts in the
        same amount each week.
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
          style={input}
        />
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
            style={{ ...input, marginBottom: 8 }}
          />
        ))}
        <div style={{ display: "flex", gap: 8 }}>
          {names.length < MAX_MEMBERS && (
            <button
              data-testid="add-member"
              onClick={() => setNames((p) => [...p, ""])}
              style={chipBtn}
            >
              Add a person
            </button>
          )}
          {names.length > MIN_MEMBERS && (
            <button
              data-testid="remove-member"
              onClick={() => setNames((p) => p.slice(0, -1))}
              style={chipBtn}
            >
              Remove last
            </button>
          )}
        </div>
        <p style={{ fontSize: 13, color: "#5c6b64", margin: "8px 0 0" }}>
          The order you list people in is the order they take the pot.
          The first person listed takes the pot first.
        </p>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label htmlFor="amount" style={label}>
          How much does each person put in each week?
        </label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          {PRESETS.map((p) => (
            <button
              key={p}
              data-testid={`amount-${p}`}
              onClick={() => setAmount(p)}
              aria-pressed={amount === p}
              style={{
                ...chipBtn,
                background: amount === p ? "#0e6b4f" : "#fff",
                color: amount === p ? "#fff" : "#14201b",
                borderColor: amount === p ? "#0e6b4f" : "#d5dbd7",
              }}
            >
              ${p}
            </button>
          ))}
        </div>
        <input
          id="amount"
          data-testid="amount-input"
          type="number"
          min={1}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          style={input}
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
          style={input}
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
          style={input}
        />
        <p style={{ fontSize: 13, color: "#5c6b64", margin: "8px 0 0" }}>
          Rounds run weekly, on the same day each week.
        </p>
      </div>

      <div
        data-testid="pot-preview"
        style={{
          background: "#e6f2ec",
          borderRadius: 16,
          padding: "18px 16px",
          marginBottom: 20,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: "#0a4d39" }}>
          The pot each week
        </div>
        <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>
          {money(potLocal, currency)} · {money(potUsd, "USD")}
          {potSol !== null ? (
            <span style={{ fontSize: 15, fontWeight: 600, color: "#0a4d39" }}>
              {" "}
              · about {potSol.toFixed(2)} SOL
            </span>
          ) : null}
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.55, marginTop: 6 }}>
          That is {money(amountLocal, currency)} from each of{" "}
          {Math.max(members.length, 1)}{" "}
          {members.length === 1 ? "person" : "people"}. On your turn, you take
          the whole {money(potLocal, currency)}.
        </div>
        <div style={{ fontSize: 13, color: "#0a4d39", marginTop: 8 }}>
          {currencyInfo(currency).label} amounts use live CoinGecko prices.
        </div>
      </div>

      <button data-testid="save-circle" onClick={save} style={primaryBtn}>
        Start this circle
      </button>
      <p style={{ fontSize: 13, color: "#5c6b64", textAlign: "center", margin: "12px 0 0" }}>
        Demo. No real money moves.
      </p>
    </div>
  );
}
