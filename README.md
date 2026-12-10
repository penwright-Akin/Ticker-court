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

Tabs on every screen: **Trial / Memes / Judge / Cases / Rewards** (mobile-first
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
  +20 pts), verdict PNG download, onchain Base Sepolia panel (connect wallet, record verdict, claim badge, treasury vote).
- **Cases** — nominate tomorrow's case (TSLA/COIN/HOOD/AAPL, +15 pts),
  Appeal / Redemption Arc status, and the case archive of past verdicts.
  Deep-link: `/?tab=cases`.
- **Rewards** — points, juror streak, badges (I Was There / Top Prosecutor /
  7-Day Juror), treasury vote (points-only), leaderboard, invite-a-juror link.
- **Farcaster Mini App ready** — `/.well-known/farcaster.json` manifest,
  `fc:miniapp`/`fc:frame` meta, `sdk.actions.ready()` on load, icon + OG SVG.

## Real vs demo/gated (honest list)

Real: your vote + one-vote guard, meme filing/upvoting, points, streak,
badges, nomination, treasury vote, invite link, share/PNG, countdown,
Stooq price when reachable, Farcaster ready() call.
Demo/example (labelled in UI): seed jury counts, example exhibits,
example leaderboard jurors, demo case archive, appeal case, nomination/
treasury example counts.
Gated: VerdictRegistry contract deployment (compiled and ready; needs a
deployer wallet with free Base Sepolia faucet ETH — until the address env
var is set, onchain actions are real calldata-proof transactions, labelled
as such in the UI; no fake tx hash / BaseScan link), Farcaster account association
(manifest `accountAssociation: null` until signed for the real domain),
multi-user votes/points (v1 persists per-device in localStorage; a shared
backend is the first post-hackathon step).
Never in v1: real-money betting, a token, real stock trading, fake payouts.

## Blockchain (Base Sepolia testnet, chain 84532)

Real onchain activity, honestly labelled. Two modes:

1. **Registry mode** — `NEXT_PUBLIC_VERDICT_REGISTRY_ADDRESS` set to the
   deployed `contracts/VerdictRegistry.sol`: *Record verdict*, *Claim juror
   badge* and *Record treasury vote* are real contract calls. The contract
   holds no funds, is not payable, has no owner, and a recorded verdict can
   never be edited or deleted (first record per case wins; one badge and
   one treasury vote per address per case).
2. **Calldata-proof mode** (current live mode until deployment) — the same
   buttons send a real 0-value transaction from the juror's own wallet with
   the verdict/badge/vote data in calldata, verifiable on BaseScan Sepolia.
   The UI labels this clearly; it is never presented as a contract call.

Wallet: Farcaster Mini App host wallet inside Warpcast/Base App, or an
injected wallet (Coinbase Wallet/MetaMask) in a browser. The app switches
the wallet to Base Sepolia. Gas is free testnet ETH from a Base Sepolia
faucet — never pay real money for it.

### Deploy the registry (exact steps, ~5 minutes, $0)

1. Create a fresh deployer wallet (any wallet app). Never use a wallet
   holding real funds, and never paste its private key into chat or a file
   in this repo.
2. Get free Base Sepolia faucet ETH to that wallet's public address
   (search "Base Sepolia faucet"; Coinbase/Alchemy faucets are free).
3. In this repo: `npm install && npm run compile`
4. Deploy with the key in the shell env only:
   `DEPLOYER_PRIVATE_KEY=0x... npm run deploy:sepolia`
   The script prints the contract address + BaseScan link.
5. In Vercel → ticker-court → Settings → Environment Variables, set
   `NEXT_PUBLIC_VERDICT_REGISTRY_ADDRESS` to that address (public value),
   then redeploy. The app switches to registry mode automatically.
6. Open the live app → Judge tab → Connect wallet → Record verdict, and
   confirm the tx on BaseScan Sepolia.

Submission copy note: "Verdicts, juror badges and treasury votes are
recorded on Base Sepolia — via the VerdictRegistry contract once deployed
(address in README/env), and as verifiable onchain calldata proofs from
jurors' wallets until then. Testnet only; no betting, token or trading."

## Money model

1. Hackathon prize first. 2. Sponsored trials (brands pay to be the case).
3. Later: verdict-card mint fees, meme-bounty sponsorship cut, partner
referrals, Jury Pass. Treasury (fees/sponsors in, jurors vote spend) is
the flywheel. Points first, sponsors second, fees third.

## Submission checklist (needs Akin's approval at each step)

- [x] Approve local build + design
- [x] Create GitHub repo (separate from Kestrel) + push
- [x] Deploy on Vercel; set `NEXT_PUBLIC_APP_URL` to the real domain
- [ ] Deploy VerdictRegistry to Base Sepolia (faucet ETH, steps above);
      set `NEXT_PUBLIC_VERDICT_REGISTRY_ADDRESS` in Vercel + redeploy
- [ ] Connect Vercel project to GitHub repo for auto-deploy (dashboard)
- [ ] Sign Farcaster account association for the domain; update manifest
- [ ] Test inside Warpcast/Base App (splash dismiss, vote flow)
- [ ] Build-in-public posts on X + Farcaster tagging @buildonbase
- [ ] Record demo video; submit via the Base Stocks Maxxing form
      before Sat Dec 12, 2026 23:59 UTC
- [ ] Claim CoinGecko Analyst API (Long Tail) — same Saturday, do not miss
