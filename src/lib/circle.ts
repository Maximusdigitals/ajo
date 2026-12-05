// Ajo: a rotating savings circle. Plain model, no jargon.
// A group agrees an amount and a schedule. Everyone puts in the same
// amount every round. One person takes the whole pot each round, until
// everyone has had a turn.

export type Member = {
  id: string;
  name: string;
};

export type Circle = {
  id: string;
  name: string;
  /** Amount each member puts in each round, in US dollars. */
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
  /** True while money is demo money. Phase 1 is always demo. */
  demo: boolean;
};

export const MIN_MEMBERS = 3;
export const MAX_MEMBERS = 8;
export const SCHEDULE_DAYS = 7;

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** The whole pot: amount times members. */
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
  };
}
