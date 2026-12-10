# Ticker Court ⚖️

A tokenized stock goes on trial every day. The community is the jury.
Vote **Guilty** or **Set him free**, file meme evidence, and the AI Judge
delivers the verdict — recorded on Base.

Built for **Base Stocks Maxxing — Meme & Community track**
(deadline Sat Dec 12, 2026, 23:59 UTC). Separate from Kestrel and
Fantasy Stock League: own brand, own repo/app, own points.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build check
npm start
```

No API keys, no secrets, $0. Optional env: `NEXT_PUBLIC_APP_URL`
(the deployed URL, used in the Farcaster manifest + share embeds).

## What's in v1

Tabs on every screen: **Trial / Memes / Judge / Rewards** (mobile-first
Mini App layout, Base-blue meme design).

- **Trial** — today's case (NVDA), real price move from Yahoo Finance/Stooq (free, no key)
  with source/time label, or a clearly-labelled demo case if the fetch fails;
  earnings/verdict countdown to 23:59 UTC; Guilty vs Set him free vote with
  live % bar; one vote per juror/device (localStorage guard); +50 pts.
- **Memes** — prosecution vs defense evidence feed; file your own exhibit
  (+30 pts), upvote exhibits (+5 pts). Your exhibits persist on-device.
- **Judge** — verdict derived from the actual vote split (deterministic judge
  engine with roast lines at $0 — no live LLM call in v1), GUILTY/ACQUITTED
  stamp, CEO roast, sentence, share verdict (Web Share API + copy fallback,
  +20 pts), verdict PNG download, case archive, Base Sepolia record section.
- **Rewards** — points, juror streak, badges (I Was There / Top Prosecutor /
  7-Day Juror), treasury vote (points-only), leaderboard, invite-a-juror link.
- **Nominate tomorrow's case** (TSLA/COIN/HOOD/AAPL) and **Appeal /
  Redemption Arc** status on the Trial tab.
- **Farcaster Mini App ready** — `/.well-known/farcaster.json` manifest,
  `fc:miniapp`/`fc:frame` meta, `sdk.actions.ready()` on load, icon + OG SVG.

## Real vs demo/gated (honest list)

Real: your vote + one-vote guard, meme filing/upvoting, points, streak,
badges, nomination, treasury vote, invite link, share/PNG, countdown,
Stooq price when reachable, Farcaster ready() call.
Demo/example (labelled in UI): seed jury counts, example exhibits,
example leaderboard jurors, demo case archive, appeal case, nomination/
treasury example counts.
Gated: Base Sepolia verdict recording (no fake tx hash / BaseScan link —
unlocks with wallet connect after deploy), Farcaster account association
(manifest `accountAssociation: null` until signed for the real domain),
multi-user votes/points (v1 persists per-device in localStorage; a shared
backend is the first post-hackathon step).
Never in v1: real-money betting, a token, real stock trading, fake payouts.

## Money model

1. Hackathon prize first. 2. Sponsored trials (brands pay to be the case).
3. Later: verdict-card mint fees, meme-bounty sponsorship cut, partner
referrals, Jury Pass. Treasury (fees/sponsors in, jurors vote spend) is
the flywheel. Points first, sponsors second, fees third.

## Submission checklist (needs Akin's approval at each step)

- [ ] Approve local build + design
- [ ] Create GitHub repo (separate from Kestrel) + push
- [ ] Deploy on Vercel; set `NEXT_PUBLIC_APP_URL` to the real domain
- [ ] Sign Farcaster account association for the domain; update manifest
- [ ] Test inside Warpcast/Base App (splash dismiss, vote flow)
- [ ] Build-in-public posts on X + Farcaster tagging @buildonbase
- [ ] Record demo video; submit via the Base Stocks Maxxing form
      before Sat Dec 12, 2026 23:59 UTC
- [ ] Claim CoinGecko Analyst API (Long Tail) — same Saturday, do not miss
