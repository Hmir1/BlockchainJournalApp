// Quick helper to create a local .env for Sepolia deploys.
// This file writes secrets to contracts/.env (which is ignored by git).
// Use a test wallet (reminder: never paste a mainnet wallet key into random projects).

const fs = require('fs');
const path = require('path');
const readline = require('readline');

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, (ans) => resolve(ans.trim())));
}

function looksLikePrivateKey(pk) {
  return /^0x[0-9a-fA-F]{64}$/.test(pk);
}

(async () => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  try {
    console.log('\nSepolia setup (writes contracts/.env)');
    console.log('Tip: make a fresh test wallet in MetaMask for this.\n');

    const rpcUrl = await ask(rl, 'Sepolia RPC URL (Alchemy/Infura/etc): ');
    const pk = await ask(rl, 'Sepolia PRIVATE KEY (0x...): ');
    const etherscan = await ask(rl, 'Etherscan API key (optional, press enter to skip): ');

    if (!rpcUrl) {
      throw new Error('RPC URL is required.');
    }
    if (!looksLikePrivateKey(pk)) {
      throw new Error('Private key must look like 0x + 64 hex chars.');
    }

    const envPath = path.join(__dirname, '..', '.env');
    const lines = [
      `SEPOLIA_RPC_URL=${rpcUrl}`,
      // hardhat.config.js reads PRIVATE_KEY
      `PRIVATE_KEY=${pk}`,
    ];
    if (etherscan) lines.push(`ETHERSCAN_API_KEY=${etherscan}`);
    lines.push('');

    fs.writeFileSync(envPath, lines.join('\n'), 'utf8');
    console.log(`\n Wrote ${envPath}`);
    console.log('Next: npm run deploy:sepolia\n');
  } catch (err) {
    console.error(`\n${err.message}\n`);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
})();
