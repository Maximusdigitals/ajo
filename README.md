# Ajo. Save together, take turns.

A savings circle for friends anywhere in the world. Everyone puts in
the same amount each week. One person takes the whole pot each week,
until everyone has had a turn.

The same system has a different name in every place. Tanda in Mexico.
Stokvel in South Africa. Chit fund in India. Hui in China. Arisan in
Indonesia. Susu and Ajo in West Africa and the Caribbean. Hundreds of
millions of people save this way, in over 90 countries.

## What it does

- Start a circle. Pick your people, your amount, your currency, and
  your start day. The app shows the pot and what each person takes on
  their turn, in plain words.
- See the circle. The pot as a big animated number with a progress
  ring, whose turn it is, who paid this round, reminders and a
  countdown, who is next, and the full turn order as a vertical
  timeline with avatars.
- Save in SOL or USDC. At creation, pick the coin your circle saves
  in. Both coins are priced live by CoinGecko, and the pot is shown
  in that coin plus local currency and USD.
- Start from a template. One tap: Trip fund, Rent, New phone,
  Business stock. Each pre-fills amount, coin and people.
- Share a circle. A clean share card with copy-to-share text, ready
  to post to X.
- Past circles and history. Finished circles and every payout, who
  took the pot each round.
- Invite friends. Copy a shareable invite link and text.
- Live prices. Amounts show in USD, in SOL, and in your own currency,
  from live CoinGecko prices, with the source and freshness on screen.
  A 7-day SOL sparkline shows the week at a glance.
- Connect a wallet. A real Solana wallet on devnet (Phantom or
  Solflare) via the wallet adapter, plus the clearly labelled demo
  wallet. If no wallet is installed the screen says so in plain
  words and links to install one. It never fakes a connection.

## Demo money

Phase 2a and 2b use demo money only. The app says so on every
screen: "Demo. No real money moves." Contributions are tracked,
pots are paid out in demo, and nothing real is moved. Real money
escrow is a later phase.

## CoinGecko API

CoinGecko data drives the product. Every amount converts from USD into
the member's own currency using live CoinGecko rates, and every pot
shows its SOL value from the live SOL price.

- Local dev: copy `.env.example` to `.env.local` and add the CoinGecko
  Demo key as `COINGECKO_API_KEY`. The server routes `/api/prices`
  (SOL + USDC prices) and `/api/sparkline` (7-day SOL chart) use it.
  Never commit `.env.local`.
- Static host (GitHub Pages): there is no server, so the browser calls
  CoinGecko's public no-key endpoint directly. If both fail, the app
  shows clearly labelled demo prices and never passes them off as live.

## Solana

- Phase 1: wallet connect is a demo wallet, clearly labelled. Circle
  data is stored on the device.
- Phase 2b: real wallet connect (Phantom or Solflare) on Solana
  devnet only, never mainnet. When a member is marked paid, the app
  writes a memo transaction on devnet recording the circle id, round,
  member, amount and coin, using the SPL Memo program. Each record
  shows a link to the Solana Explorer devnet transaction, so anyone
  can check it. The memo sender is a devnet-only test keypair funded
  from the devnet faucet; it never holds real money. The onchain
  record is a devnet proof, not a real payment: the screen says
  "Devnet record. No real money moves." Real money escrow is a
  later phase, not built here.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The app is phone first. Test at 390px.

## Deploy to GitHub Pages

```bash
rm -rf .next
GITHUB_PAGES=true npm run build
```

This builds a static export under the `/ajo` base path. Serve `out/`
or push it to the `gh-pages` branch. If the repo name changes, change
`basePath` in `next.config.ts` and rebuild.

## Hackathon

Built for the CoinGecko Long Tail hackathon, Consumer Apps track.
Deadline 15 Dec 2026, 23:59 UTC. This is a different project from
StockSplit (Analytics track). One project, one track.

## Deploy record

**LIVE 5 Dec 2026 (~19:50 WAT) at https://maximusdigitals.github.io/ajo/** — phase 1, build `5avsIazImSiRNIrI8rNs1`.
- main `88568d23b82176c89e7f493bdaaa60ad0e5d92a8` (25 text paths), gh-pages `f986459c0236a4a77e9779605436335730409823` (25 text paths). Sync record: `~/workspace/hackathon-starter/ajo.muse-github-snapshot-sync.json` (4 entries).
- First push (build `CcN3hp025a0hGGwobdRvO`, main `c535eb71…`, gh-pages `3356db88…`) served the page but JS/CSS 404'd: the app had no `public/.nojekyll`, so Pages' Jekyll ignored `_next/`. Fixed by adding the empty `public/.nojekyll`, rebuilding, and re-pushing both branches. Curl after the fix: entry/favicon/chunk/CSS/`_buildManifest.js` all 200, live HTML carries the new build id, old build id absent.
- Repo: https://github.com/Maximusdigitals/ajo (public, created by Maxwell in his browser; the GitHub App cannot create repos).
- Money and wallet are demo only, clearly labelled. Prices are live from CoinGecko's public no-key endpoint in a real browser; the VM's headless browser cannot reach it, so it shows labelled demo prices there.
