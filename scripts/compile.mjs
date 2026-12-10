// Compile contracts/VerdictRegistry.sol -> contracts/VerdictRegistry.artifact.json
// Usage: npm run compile
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const solc = require("solc");

const source = readFileSync(new URL("../contracts/VerdictRegistry.sol", import.meta.url), "utf8");
const input = {
  language: "Solidity",
  sources: { "VerdictRegistry.sol": { content: source } },
  settings: {
    optimizer: { enabled: true, runs: 200 },
    outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));
const errors = (output.errors || []).filter((e) => e.severity === "error");
if (errors.length) {
  for (const e of errors) console.error(e.formattedMessage);
  process.exit(1);
}
for (const w of output.errors || []) console.warn(w.formattedMessage);

const c = output.contracts["VerdictRegistry.sol"].VerdictRegistry;
const artifact = {
  contractName: "VerdictRegistry",
  compiler: solc.version(),
  abi: c.abi,
  bytecode: "0x" + c.evm.bytecode.object,
};
writeFileSync(
  new URL("../contracts/VerdictRegistry.artifact.json", import.meta.url),
  JSON.stringify(artifact, null, 2) + "\n"
);
console.log(`Compiled VerdictRegistry (solc ${artifact.compiler}), bytecode ${artifact.bytecode.length} chars`);
