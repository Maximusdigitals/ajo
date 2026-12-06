// Ajo: a rotating savings circle. Plain model, no jargon.
// A group agrees an amount and a schedule. Everyone puts in the same
// amount every round. One person takes the whole pot each round, until
// everyone has had a turn.

export type Member = {
  id: string;
  name: string;
};

/** One devnet memo receipt for a contribution. A receipt is proof
    a payment was recorded on devnet, not a real payment. */
export type OnchainRecord = {
  memberId: string;
  memberName: string;
  round: number;
  memo: string;
  signature: string | null;
  status: "pending" | "confirmed" | "failed";
  date: string;
  error?: string;
};
export type PayoutRecord = {
  round: number;
  memberId: string;
  memberName: string;
  /** Pot in the circle's saving coin, at payout time. */
  potCoin: number;
  coin: "SOL" | "USDC";
  potUsd: number;
  /** ISO date of the payout. */
  date: string;
};

export type SaveCoin = "SOL" | "USDC";

export type Circle = {
  id: string;
  name: string;
  /** Amount each member puts in each round, in US dollars. Kept as a
      snapshot so old circles still work when prices are missing. */
  amountUsd: number;
  /** Display currency code, e.g. USD, NGN, MXN. */
  currency: string;
  schedule: "weekly";
  /** ISO date of round 1. */
  startDate: string;
  /** Turn order. members[i] takes the pot in round i + 1. */
  members: Member[];
  createdAt: number;
  /** Member ids who have paid in the current round (demo tracking). */
  paidThisRound: string[];
  /** 1-based round number in progress. */
  currentRound: number;
  /** True while money is demo money. Phase 2a is always demo. */
  demo: boolean;
  /** The coin this circle saves in. USDC is dollars on Solana, SOL is SOL. */
  saveCoin: SaveCoin;
  /** Amount each member puts in each round, in the saving coin. */
  amountCoin: number;
  /** Finished payouts, oldest first. */
  history: PayoutRecord[];
  /** Devnet memo receipts for contributions, oldest first. */
  onchain: OnchainRecord[];
};

export const MIN_MEMBERS = 3;
export const MAX_MEMBERS = 8;
export const SCHEDULE_DAYS = 7;

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** Fill in fields that circles saved before phase 2a do not have. */
export function normalizeCircle(c: Circle): Circle {
  const saveCoin: SaveCoin = c.saveCoin === "SOL" ? "SOL" : "USDC";
  return {
    ...c,
    saveCoin,
    amountCoin:
      typeof c.amountCoin === "number" && c.amountCoin > 0
        ? c.amountCoin
        : c.amountUsd,
    history: Array.isArray(c.history) ? c.history : [],
    onchain: Array.isArray(c.onchain) ? c.onchain : [],
  };
}

/** Live price of one unit of the saving coin, in USD. */
export function coinPriceUsd(
  coin: SaveCoin,
  prices: { solUsd: number | null; usdcUsd: number | null }
): number | null {
  if (coin === "SOL") return prices.solUsd;
  return prices.usdcUsd ?? 1;
}

/** Amount each person puts in each round, in USD at live prices. */
export function amountUsdLive(
  circle: Circle,
  prices: { solUsd: number | null; usdcUsd: number | null }
): number {
  const p = coinPriceUsd(circle.saveCoin, prices);
  if (p === null || p === undefined) return circle.amountUsd;
  return circle.amountCoin * p;
}

/** The whole pot, in the saving coin. */
export function potCoin(circle: Circle): number {
  return circle.amountCoin * circle.members.length;
}

/** The whole pot, in USD at live prices. */
export function potUsdLive(
  circle: Circle,
  prices: { solUsd: number | null; usdcUsd: number | null }
): number {
  const p = coinPriceUsd(circle.saveCoin, prices);
  if (p === null || p === undefined) return potUsd(circle);
  return potCoin(circle) * p;
}

/** The whole pot in USD, from the stored snapshot. */
export function potUsd(circle: Circle): number {
  return circle.amountUsd * circle.members.length;
}

/** Number of rounds: one turn per member. */
export function totalRounds(circle: Circle): number {
  return circle.members.length;
}

/** Who takes the pot in this round. */
export function currentTurn(circle: Circle): Member | null {
  return circle.members[circle.currentRound - 1] ?? null;
}

/** Who takes the pot next round, or null on the last round. */
export function nextTurn(circle: Circle): Member | null {
  return circle.members[circle.currentRound] ?? null;
}

/** Date of a given round (1-based), from the start date. */
export function roundDate(circle: Circle, round: number): Date {
  const start = new Date(circle.startDate + "T12:00:00");
  const d = new Date(start);
  d.setDate(d.getDate() + (round - 1) * SCHEDULE_DAYS);
  return d;
}

/** True when the circle is finished (everyone has had a turn). */
export function isFinished(circle: Circle): boolean {
  return circle.currentRound > circle.members.length;
}

export function paidCount(circle: Circle): number {
  return circle.paidThisRound.length;
}

export function hasPaid(circle: Circle, memberId: string): boolean {
  return circle.paidThisRound.includes(memberId);
}

/** Members who have not paid yet this round. */
export function unpaidMembers(circle: Circle): Member[] {
  return circle.members.filter((m) => !hasPaid(circle, m.id));
}

/** Move to the next round. Returns a new circle object. */
export function advanceRound(circle: Circle): Circle {
  return {
    ...circle,
    currentRound: circle.currentRound + 1,
    paidThisRound: [],
  };
}

export function markPaid(circle: Circle, memberId: string): Circle {
  if (circle.paidThisRound.includes(memberId)) return circle;
  return { ...circle, paidThisRound: [...circle.paidThisRound, memberId] };
}

export function validateCircle(input: {
  name: string;
  amountUsd: number;
  members: string[];
}): string[] {
  const problems: string[] = [];
  if (!input.name.trim()) problems.push("Give your circle a name.");
  if (!(input.amountUsd > 0)) problems.push("Pick an amount above zero.");
  if (input.members.length < MIN_MEMBERS)
    problems.push(`Add at least ${MIN_MEMBERS} people.`);
  if (input.members.length > MAX_MEMBERS)
    problems.push(`Keep it to ${MAX_MEMBERS} people or fewer.`);
  const names = input.members.map((m) => m.trim().toLowerCase());
  if (names.some((n) => !n)) problems.push("Every person needs a name.");
  if (new Set(names).size !== names.length)
    problems.push("Use a different name for each person.");
  return problems;
}

/** One-tap starters. Each pre-fills name, coin, amount and people. */
export type CircleTemplate = {
  id: string;
  label: string;
  name: string;
  blurb: string;
  saveCoin: SaveCoin;
  amountCoin: number;
  memberCount: number;
  currency: string;
};

export const TEMPLATES: CircleTemplate[] = [
  {
    id: "trip",
    label: "Trip fund",
    name: "Trip fund",
    blurb: "Save for a trip, a little each week.",
    saveCoin: "SOL",
    amountCoin: 0.5,
    memberCount: 5,
    currency: "USD",
  },
  {
    id: "rent",
    label: "Rent",
    name: "Rent circle",
    blurb: "Split the rent pot, one person each week.",
    saveCoin: "USDC",
    amountCoin: 100,
    memberCount: 4,
    currency: "USD",
  },
  {
    id: "phone",
    label: "New phone",
    name: "New phone fund",
    blurb: "A new phone, paid for together.",
    saveCoin: "USDC",
    amountCoin: 50,
    memberCount: 6,
    currency: "USD",
  },
  {
    id: "stock",
    label: "Business stock",
    name: "Business stock",
    blurb: "Restock the shop, one turn each week.",
    saveCoin: "SOL",
    amountCoin: 0.25,
    memberCount: 5,
    currency: "USD",
  },
];

export function templateById(id: string): CircleTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

/** A demo circle so a first visitor can see how it works. */
export function demoCircle(): Circle {
  const today = new Date();
  const iso = today.toISOString().slice(0, 10);
  return {
    id: "demo-circle",
    name: "Our trip fund",
    amountUsd: 25,
    currency: "USD",
    schedule: "weekly",
    startDate: iso,
    members: [
      { id: "m-maya", name: "Maya" },
      { id: "m-diego", name: "Diego" },
      { id: "m-priya", name: "Priya" },
      { id: "m-chen", name: "Chen" },
      { id: "m-fatima", name: "Fatima" },
    ],
    createdAt: Date.now(),
    paidThisRound: ["m-maya", "m-diego", "m-priya"],
    currentRound: 1,
    demo: true,
    saveCoin: "USDC",
    amountCoin: 25,
    history: [],
    onchain: [],
  };
}
