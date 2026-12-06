# Ajo phase 2 — scoped options for Maxwell's call

Prepared 2026-12-06 ~06:00 UTC. Decision still open since 2026-12-05 ~20:05 WAT.
Deadline: Tue 15 Dec 2026, 23:59 UTC (Wed 16 Dec, 00:59 WAT). 9 days left.

## Where phase 1 stands (verified this morning)

- Live and returning HTTP 200: https://maximusdigitals.github.io/ajo/
- Repo: https://github.com/Maximusdigitals/ajo (public)
- Wallet is demo only: `src/components/WalletButton.tsx` connects a labelled
  demo wallet; `src/lib/store.ts` keeps circles in localStorage on the device.
- No Solana packages installed yet (`package.json`: only next 16.4.6, react 19,
  tailwind 4.3.3). No server, no accounts.
- Prices are live from CoinGecko. Money is demo only, clearly labelled.
- The demo video (up to 3 min, required for submission) is NOT made yet and
  cannot be made until this call is made, because it shows the build chosen.

## The call

Build real Solana wallet connect + onchain contribution records before
15 Dec, or submit phase 1 as it is?

## Option A — Submit phase 1 as-is

- Extra build: none. Video can start today.
- Risk: the judges' question "does it use Solana for real?" gets the answer
  "demo wallet only". CoinGecko data is real, Solana use is not.
- Best if Maxwell wants the safest finish and an early submission.

## Option B — Phase 2 light (recommended)

Real wallet connect + devnet memo records. No custom program, no real money.

1. Wallet connect with the standard Solana Wallet Adapter
   (`@solana/wallet-adapter-react` + `@solana/web3.js`, Phantom/Solflare):
   a small client-only provider wraps the app, which fits this static
   Next.js export — the adapter's own pattern is a `"use client"` provider
   and the layout stays a server component. Verified against the adapter
   docs pattern this morning.
2. Onchain contribution records with the SPL Memo program
   (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`, verified against
   solana.com cookbook): when a member marks a contribution paid, the app
   sends a devnet transaction carrying a short memo, e.g.
   `ajo:v1:circle=<id>:round=2:member=<name>:amount=50:usd`, and shows the
   signature with a link to the devnet Solana Explorer page. Anyone can
   check it. Devnet SOL is free from the faucet; nothing real moves.
3. Circles stay in localStorage; the chain holds a public receipt, not the
   data store. Real-money escrow stays a later phase either way.

- Effort: about 2-3 build days + one phone test round.
- Test point on his iPhone: connecting from Safari needs the Phantom app
  installed (deep link out and back). Must be tried on the phone, not assumed.
- Label it "Solana devnet" on screen, same honesty rule as demo money.

## Option C — Phase 2 full: custom onchain program

A small Anchor program on devnet that stores contribution records onchain
instead of memo receipts. Real, but: Rust/Anchor setup, program deploy,
IDL wiring, and a new failure surface. About 4-6 build days, and it squeezes
the video into the last 2 days. Not recommended with 9 days left.

## Suggested shape if he picks B

- Sun 6 / Mon 7 Dec: call made, adapter + devnet wiring built.
- Tue 8 – Wed 9 Dec: memo records + Explorer links, phone test with Phantom.
- Thu 10 Dec: polish + play-test.
- Fri 11 – Sat 12 Dec: demo video (up to 3 min) of the phase 2 build.
- Mon 14 Dec: submit with a day of buffer. Tue 15 Dec is the hard deadline.

If he picks A: video this week, submit early, no phase 2 build.

## What NOT to do before his call

Do not start building phase 2. His standing rule: repeat the scope back in
his exact words and wait for the nod. This file is the scope to put to him.
