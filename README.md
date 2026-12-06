# Ajo. Save together, take turns.

A savings circle for friends anywhere in the world. Everyone puts in
the same amount each week. One person takes the whole pot each week,
until everyone has had a turn.

The same system has a different name in every place. Tanda in Mexico.
Stokvel in South Africa. Chit fund in India. Hui in China. Arisan in
Indonesia. Susu and Ajo in West Africa and the Caribbean. Hundreds of
millions of people save this way, in over 90 countries.

- Live demo: https://maximusdigitals.github.io/ajo/
- Repo: https://github.com/Maximusdigitals/ajo
- Data by CoinGecko API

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

## Screenshots

![Home: live prices, one tap templates, bottom nav](docs/screenshots/push-01-home.png)

![Create: pick a template, save in SOL or USDC](docs/screenshots/push-03-create-template-sol.png)

![Circle: who takes the pot, who paid, mark as paid](docs/screenshots/push-07-round2.png)

## Demo money

Phase 2a and 2b use demo money only. The app says so on every
screen: "Demo. No real money moves." Contributions are tracked,
pots are paid out in demo, and nothing real is moved. Real money
escrow is a later phase.

## How CoinGecko API is used

CoinGecko data drives the product. It is not a price tag on the side.
Every amount in the app passes through CoinGecko.

- Live prices. The top ticker shows live SOL and USDC prices, with
  the source and freshness on screen ("Prices by CoinGecko. Just
  now."). The price feed is the CoinGecko simple price endpoint.
- The pot in three monies. Every pot shows in the coin the circle
  saves in (SOL or USDC), in US dollars, and in the member's own
  currency (NGN, MXN, ZAR, INR, IDR, EUR, GBP, PHP, KES and more).
  The conversion uses live CoinGecko rates.
- The 7-day sparkline. The circle view shows a 7-day SOL price line
  with the low and high of the week, so members see what their pot
  was worth across the week.
- Two routes, one source. In local dev the server routes
  `/api/prices` (SOL + USDC prices) and `/api/sparkline` (7-day SOL
  chart) call CoinGecko with the key from `.env.local`. On the static
  host (GitHub Pages) there is no server, so the browser calls
  CoinGecko's public no-key endpoint directly. Either way the screen
  says where the price came from and how fresh it is.
- Honest when offline. If CoinGecko cannot be reached, the app shows
  clearly labelled demo prices ("Demo prices. Sample prices, not
  live.") and never passes them off as live.

## How Solana is used

- Real wallet connect. A real Solana wallet (Phantom or Solflare)
  connects through the wallet adapter, on Solana devnet only, never
  mainnet. When connected the screen shows the wallet address and
  its devnet SOL balance. If no wallet is installed the screen says
  so in plain words and links to install one. It never fakes a
  connection. A clearly labelled demo wallet is still there as a
  fallback for trying the app without a wallet.
- Onchain contribution records. When a member is marked paid, the
  app writes a memo transaction on devnet using the SPL Memo program.
  The memo records the circle, the round, the member, the amount and
  the coin, in this exact format:

  `ajo:v1:circle=<circle id>:round=<round number>:member=<name>:amount=<amount>:coin=<SOL or USDC>`

  Each record shows a link to the Solana Explorer devnet
  transaction, so anyone can click it and check the record onchain.
- Proven onchain. 6 memo transactions (4 SOL, 2 USDC) are finalized
  on devnet, each with no error and the exact memo text readable
  onchain. They were funded by 0.1 devnet SOL sent from the
  builder's own wallet. The proof, with every signature, slot and
  Explorer link, is at `verify/phase2b-wallet/devnet-memo-verified.json`.
  Example (SOL): https://explorer.solana.com/tx/3onFSgKntd5VSgWycc3MnpAJM8xUrQaMLLtMS33t9eEomDERkq1cSvEPZEdqb7x36ZifcpmZXKwBj3Vm74tGHfMV?cluster=devnet
- Devnet only, demo money only. The memo sender is a devnet-only
  test keypair; it never holds real money. The onchain record is a
  devnet proof, not a real payment: the screen says "Devnet record.
  No real money moves." Real money escrow is a later phase, not
  built here. Circles are stored on the device (localStorage).

## How money stays safe

Today Ajo runs on trust, like the real circles it copies. About 850
million people already save this way worldwide: Tanda in Mexico,
Stokvel in South Africa, Chit fund in India, Hui in China, Arisan in
Indonesia, Susu and Ajo in West Africa and the Caribbean. The circle
is friends, family, coworkers. If the first person runs with the
pot, they lose their people and their name. Nobody lets them into a
circle again. That is the real system.

Trust works for people who know each other. It does not work for
strangers. That is the one thing stopping this from going bigger.

The next phase is escrow. The pot never sits with any person.
Each week's money goes into escrow. It releases the pot to the
right person on the right week, automatically. Nobody holds the
money, so nobody can run with it. Two guards back it up. Each
member locks a deposit up front, lost if they vanish after taking
the pot. A small insurance pot from a tiny fee covers the circle
if one person disappears.

The escrow is designed here, not built yet. The demo proves the
groundwork. The whole circle works end to end, and every payment
leaves a public receipt onchain. That record keeping is real and
proven, and the escrow will rely on it.

How one escrow week runs:

1. Everyone pays in.
2. The money sits in escrow.
3. The week ends.
4. Escrow releases the pot to this week's person.
5. The receipt is written onchain.

## Setup

```bash
git clone https://github.com/Maximusdigitals/ajo
cd ajo
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The app is phone first. Test at 390px.

`.env.example` holds one line, `COINGECKO_API_KEY=`, with no key in
it. Put your own free CoinGecko Demo key there if you want the
server routes to call CoinGecko with your key. The app also works
with no key at all: in the browser it calls CoinGecko's public
no-key endpoint directly. Never commit `.env.local`.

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

**LIVE 5 Dec 2026, about 19:50 WAT, at https://maximusdigitals.github.io/ajo/**, phase 1, build `5avsIazImSiRNIrI8rNs1`.
- main `88568d23b82176c89e7f493bdaaa60ad0e5d92a8` (25 text paths), gh-pages `f986459c0236a4a77e9779605436335730409823` (25 text paths). Sync record: `~/workspace/hackathon-starter/ajo.muse-github-snapshot-sync.json` (4 entries).
- First push (build `CcN3hp025a0hGGwobdRvO`, main `c535eb71…`, gh-pages `3356db88…`) served the page but JS/CSS 404'd: the app had no `public/.nojekyll`, so Pages' Jekyll ignored `_next/`. Fixed by adding the empty `public/.nojekyll`, rebuilding, and re-pushing both branches. Curl after the fix: entry/favicon/chunk/CSS/`_buildManifest.js` all 200, live HTML carries the new build id, old build id absent.
- Repo: https://github.com/Maximusdigitals/ajo (public, created by Maxwell in his browser; the GitHub App cannot create repos).
- Money and wallet are demo only, clearly labelled. Prices are live from CoinGecko's public no-key endpoint in a real browser; the VM's headless browser cannot reach it, so it shows labelled demo prices there.

**LIVE 6 Dec 2026, about 11:52 WAT, at https://maximusdigitals.github.io/ajo/**, phase 2 (2a UI + features, 2b real wallet + devnet records), build `RP4PYLA7B90Llu5JBqAz7`.
- main `68c21caaded7a8cb014f7a29ff668899e2676b01` (34 text paths), gh-pages `f1a8b025303b5594388a82a9487f35d6ee34afb9` (30 text paths). Sync record now 6 entries. Maxwell said "push" 11:41 WAT.
- Re-verified from scratch before pushing on the fresh build: normal build exit 0, tsc clean, export exit 0, API routes restored byte-identical, `.nojekyll` present, phase 2a 43/43 server + 43/43 export, phase 2b wallet 17/17 server + 17/17 export, 0 em/en dashes, no secrets in `out/`. One push-prep catch (mine, not an app defect): I ran the export build before the server verification, so `.next` was the export build and the server served `/ajo/` chunk paths that 404'd; rebuilt the normal build and re-ran all four verify runs clean.
- Curl after redeploy (~30s): entry/favicon/chunk/CSS/`_buildManifest.js` all 200, live HTML carries the new build id, old build id `5avsIazImSiRNIrI8rNs1` absent, headline present.
- Devnet memo proof (Maxwell funded 0.1 devnet SOL): 6 memos finalized onchain, proof at `verify/phase2b-wallet/devnet-memo-verified.json`. Real wallet connect still needs Maxwell's phone test with Phantom installed; real-money escrow is a later phase, not built.
