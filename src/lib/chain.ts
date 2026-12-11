"use client";

/* Real Base Sepolia (testnet, chain 84532) integration for Ticker Court.
 *
 * Two honest modes:
 * 1. Registry mode — NEXT_PUBLIC_VERDICT_REGISTRY_ADDRESS is set to the
 *    deployed VerdictRegistry contract: verdict / badge / treasury vote
 *    are real contract calls.
 * 2. Calldata-proof mode — registry not deployed yet: the same actions are
 *    real 0-value transactions from the juror's own wallet carrying the
 *    verdict data in calldata, verifiable on BaseScan Sepolia. Clearly
 *    labelled in the UI; never presented as a contract call.
 *
 * Testnet only. No mainnet, no funds held, no betting/token/trading.
 */

import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
  isAddress,
  toHex,
  type Address,
  type Hash,
} from "viem";
import { baseSepolia } from "viem/chains";
import artifact from "../../contracts/VerdictRegistry.artifact.json";

export const CASE_ID = "case-001-nvda";
export const TICKER = "NVDA";
export const CHARGE = "Pumping before earnings and making the whole timeline FOMO";
export const EXPLORER = "https://sepolia.basescan.org";

const rawRegistry = process.env.NEXT_PUBLIC_VERDICT_REGISTRY_ADDRESS;
export const REGISTRY_ADDRESS: Address | null =
  rawRegistry && isAddress(rawRegistry) ? rawRegistry : null;
export const REGISTRY_ABI = artifact.abi;

type Eip1193 = { request: (args: { method: string; params?: unknown }) => Promise<unknown> };

async function getProvider(): Promise<Eip1193 | null> {
  // Inside Warpcast / Base App the Mini App SDK exposes the host wallet.
  try {
    const { sdk } = await import("@farcaster/miniapp-sdk");
    const provider = await sdk.wallet.getEthereumProvider();
    if (provider) return provider as Eip1193;
  } catch {
    /* not in a Mini App host — fall through to injected wallet */
  }
  if (typeof window !== "undefined") {
    const injected = (window as unknown as { ethereum?: Eip1193 }).ethereum;
    if (injected) return injected;
  }
  return null;
}

export async function connectWallet() {
  const provider = await getProvider();
  if (!provider) {
    throw new Error(
      "No wallet found. Open Ticker Court inside Warpcast/Base App, or install a wallet like Coinbase Wallet or MetaMask, then try again."
    );
  }
  const walletClient = createWalletClient({ chain: baseSepolia, transport: custom(provider) });
  const [address] = await walletClient.requestAddresses();
  try {
    await walletClient.switchChain({ id: baseSepolia.id });
  } catch {
    await walletClient.addChain({ chain: baseSepolia });
    await walletClient.switchChain({ id: baseSepolia.id });
  }
  const publicClient = createPublicClient({ chain: baseSepolia, transport: http("https://sepolia.base.org") });
  return { address, walletClient, publicClient };
}

export type Wallet = Awaited<ReturnType<typeof connectWallet>>;

export function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes("user rejected") || lower.includes("denied") || lower.includes("rejected the request")) {
    return "You cancelled the wallet request — nothing was sent.";
  }
  if (lower.includes("insufficient funds") || lower.includes("insufficient balance")) {
    return "Your wallet has no Base Sepolia testnet ETH for gas. Get free testnet ETH from a Base Sepolia faucet (search “Base Sepolia faucet”), then try again. Never pay real money for testnet ETH.";
  }
  if (lower.includes("already recorded") || lower.includes("already claimed") || lower.includes("already voted")) {
    return "Already recorded onchain for this case — the court record is permanent.";
  }
  if (lower.includes("chain") && (lower.includes("mismatch") || lower.includes("not configured"))) {
    return "Your wallet is on the wrong network. Switch it to Base Sepolia (chain 84532) and try again.";
  }
  return "Transaction failed: " + msg.slice(0, 180);
}

async function sendAndWait(wallet: Wallet, hashPromise: Promise<Hash>): Promise<Hash> {
  const hash = await hashPromise;
  await wallet.publicClient.waitForTransactionReceipt({ hash });
  return hash;
}

function calldataProof(wallet: Wallet, kind: string, payload: Record<string, unknown>): Promise<Hash> {
  const data = toHex(`TICKER_COURT:${kind}:${JSON.stringify({ caseId: CASE_ID, ...payload })}`);
  return sendAndWait(
    wallet,
    wallet.walletClient.sendTransaction({
      account: wallet.address,
      chain: baseSepolia,
      to: wallet.address, // 0-value self-transaction carrying the proof in calldata
      value: BigInt(0),
      data,
    })
  );
}

export async function recordVerdictOnchain(
  wallet: Wallet,
  guiltyPct: number,
  isGuilty: boolean
): Promise<Hash> {
  const verdict = isGuilty ? "GUILTY" : "ACQUITTED";
  if (REGISTRY_ADDRESS) {
    return sendAndWait(
      wallet,
      wallet.walletClient.writeContract({
        account: wallet.address,
        chain: baseSepolia,
        address: REGISTRY_ADDRESS,
        abi: REGISTRY_ABI,
        functionName: "recordVerdict",
        args: [CASE_ID, TICKER, CHARGE, guiltyPct * 100, verdict],
      })
    );
  }
  return calldataProof(wallet, "VERDICT", {
    ticker: TICKER,
    charge: CHARGE,
    guiltyBps: guiltyPct * 100,
    verdict,
  });
}

/* Mint verdict card: the onchain juror proof.
 * Registry deployed → claimJurorBadge IS the mint (one per address per case).
 * Registry pending → real 0-value calldata proof tx + downloadable verdict PNG.
 * Never presented as a deployed-contract mint until the registry exists. */
export async function mintVerdictCardOnchain(
  wallet: Wallet,
  guiltyPct: number,
  isGuilty: boolean
): Promise<Hash> {
  if (REGISTRY_ADDRESS) return claimBadgeOnchain(wallet);
  return calldataProof(wallet, "VERDICT_CARD", {
    ticker: TICKER,
    guiltyBps: guiltyPct * 100,
    verdict: isGuilty ? "GUILTY" : "ACQUITTED",
    card: "verdict-png",
  });
}

export async function claimBadgeOnchain(wallet: Wallet): Promise<Hash> {
  if (REGISTRY_ADDRESS) {
    return sendAndWait(
      wallet,
      wallet.walletClient.writeContract({
        account: wallet.address,
        chain: baseSepolia,
        address: REGISTRY_ADDRESS,
        abi: REGISTRY_ABI,
        functionName: "claimJurorBadge",
        args: [CASE_ID],
      })
    );
  }
  return calldataProof(wallet, "JUROR_BADGE", { badge: "I Was There" });
}

export async function recordTreasuryVoteOnchain(wallet: Wallet, choice: string): Promise<Hash> {
  if (REGISTRY_ADDRESS) {
    return sendAndWait(
      wallet,
      wallet.walletClient.writeContract({
        account: wallet.address,
        chain: baseSepolia,
        address: REGISTRY_ADDRESS,
        abi: REGISTRY_ABI,
        functionName: "recordTreasuryVote",
        args: [CASE_ID, choice],
      })
    );
  }
  return calldataProof(wallet, "TREASURY_VOTE", { choice });
}

export function shortAddress(address: string): string {
  return address.slice(0, 6) + "…" + address.slice(-4);
}
