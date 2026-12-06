# Ajo. Spec, phase 1, 2a and 2b

## Product

Ajo is a rotating savings circle for friends anywhere in the world.
One line: save together, take turns.

How a circle works:
1. A group of 3 to 8 people agrees an amount and a day of the week.
2. Everyone puts in the same amount every round (weekly).
3. One person takes the whole pot each round, in turn order, until
   everyone has had a turn.

Global pitch, never Nigeria only. Same system, different names: Tanda
(Mexico), Stokvel (South Africa), Chit fund (India), Hui (China),
Arisan (Indonesia), Susu and Ajo (West Africa and the Caribbean).

## Track

CoinGecko Long Tail hackathon, Consumer Apps track. Judging questions
the build answers:
- Would someone new to crypto use it next week without help? Yes. No
  crypto knowledge needed to read a circle. Plain words only.
- Does CoinGecko data drive it? Yes. Every amount converts from USD
  into the member's own currency using live CoinGecko rates, and every
  pot shows its live SOL value.
- Does it work end to end? Yes. Create, view, pay in, pay out, invite,
  all in the app, on the phone.
- Does it use Solana for real? Phase 1: demo wallet only, clearly
  labelled. Phase 2b: real wallet connect (Phantom/Solflare) on
  devnet, plus devnet memo contribution records with Explorer links.
  Money stays demo; real money escrow is a later phase.

## Phase 1 scope

- Home: one line, one demo circle, Create button, how it works, the
  same idea everywhere.
- Create: name, 3 to 8 members by name, amount in USD (presets 5, 10,
  25, 50, 100), currency picker (USD, NGN, MXN, ZAR, INR, IDR, EUR,
  GBP, PHP, KES), weekly schedule, start date. Pot preview in local
  currency and SOL.
- Circle view: pot card, current turn, next turn, payout date, paid
  list with Mark as paid, pay the pot (enabled when all paid), advance
  to the next round, full turn timeline with dates, invite copy, delete.
- Wallet: demo wallet connect, clearly labelled, never presented as
  real.
- Money: demo only, labelled on every screen. No real payments.
- Prices: CoinGecko live, source plus freshness on screen, stale
  labelled stale, demo labelled demo.
- Storage: local storage on the device. No server, no account.
- UI: one green accent, lots of white space, 390px phone first, touch
  targets at least 44px, no em dashes in user-facing copy.

## Out of scope for phase 1

- Real Solana wallet connect (phase 2).
- Real money escrow or onchain payouts (later phase).
- Server, accounts, or shared circles across devices (later phase).
- Push notifications or reminders (later phase).

## Tech

Next.js 16.4.6, React 19, Tailwind 4.3. Static export for GitHub
Pages under base path /ajo. CoinGecko Demo key in .env.local, never
committed, never printed. Public no-key fallback in the browser.

## Rules

- No em dashes anywhere in user-facing copy.
- Demo money is labelled demo on every screen.
- Prices are labelled with source and freshness. Stale is stale.
- A key is never committed and never printed.
