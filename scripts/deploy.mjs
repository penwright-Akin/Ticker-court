// Deploy VerdictRegistry to Base Sepolia (chain 84532, testnet only).
//
// The deployer key is read from the DEPLOYER_PRIVATE_KEY environment
// variable only. Never commit it, paste it in chat, or put it in a file
// in this repo. The wallet needs free Base Sepolia faucet ETH for gas
// (a few cents of testnet ETH is plenty) — see README "Blockchain".
//
// Usage:
//   npm run compile
//   DEPLOYER_PRIVATE_KEY=0x... npm run deploy:sepolia
//
// Then set the printed address as NEXT_PUBLIC_VERDICT_REGISTRY_ADDRESS
// in Vercel (public value) and redeploy.
import { readFileSync } from "node:fs";
import { createPublicClient, createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia } from "viem/chains";

const key = process.env.DEPLOYER_PRIVATE_KEY;
if (!key) {
  console.error("DEPLOYER_PRIVATE_KEY env var is not set. See README 'Blockchain'.");
  process.exit(1);
}

const artifact = JSON.parse(
  readFileSync(new URL("../contracts/VerdictRegistry.artifact.json", import.meta.url), "utf8")
);
const account = privateKeyToAccount(key.startsWith("0x") ? key : `0x${key}`);
const transport = http(process.env.BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org");
const wallet = createWalletClient({ account, chain: baseSepolia, transport });
const publicClient = createPublicClient({ chain: baseSepolia, transport });

const balance = await publicClient.getBalance({ address: account.address });
console.log(`Deployer: ${account.address}`);
console.log(`Base Sepolia balance: ${balance} wei`);
if (balance === 0n) {
  console.error("Deployer has 0 testnet ETH. Get free Base Sepolia faucet ETH first, then re-run.");
  process.exit(1);
}

const hash = await wallet.deployContract({ abi: artifact.abi, bytecode: artifact.bytecode });
console.log(`Deploy tx: https://sepolia.basescan.org/tx/${hash}`);
const receipt = await publicClient.waitForTransactionReceipt({ hash });
console.log(`Contract: https://sepolia.basescan.org/address/${receipt.contractAddress}`);
console.log(`Set NEXT_PUBLIC_VERDICT_REGISTRY_ADDRESS=${receipt.contractAddress} in Vercel and redeploy.`);
