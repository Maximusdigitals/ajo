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
- See the circle. The pot, whose turn it is, who paid this round, who
  is next, and the full turn order with dates.
- Invite friends. Copy a shareable invite link and text.
- Live prices. Amounts show in USD, in SOL, and in your own currency,
  from live CoinGecko prices, with the source and freshness on screen.
- Connect a wallet. Phase 1 uses a clearly labelled demo wallet. Real
  Solana wallet connect comes in phase 2.

## Demo money

Phase 1 uses demo money only. The app says so on every screen: "Demo.
No real money moves." Contributions are tracked, pots are paid out in
demo, and nothing real is moved. Real money escrow is a later phase.

## CoinGecko API

CoinGecko data drives the product. Every amount converts from USD into
the member's own currency using live CoinGecko rates, and every pot
shows its SOL value from the live SOL price.

- Local dev: copy `.env.example` to `.env.local` and add the CoinGecko
  Demo key as `COINGECKO_API_KEY`. The server route `/api/prices` uses
  it. Never commit `.env.local`.
- Static host (GitHub Pages): there is no server, so the browser calls
  CoinGecko's public no-key endpoint directly. If both fail, the app
  shows clearly labelled demo prices and never passes them off as live.

## Solana

- Phase 1: wallet connect is a demo wallet, clearly labelled. Circle
  data is stored on the device.
- Phase 2: real Solana wallet connect, onchain contribution records,
  and real money escrow.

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
