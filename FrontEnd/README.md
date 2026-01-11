# FrontEnd (React)

This is the React UI for the Blockchain Journal. It connects to MetaMask, encrypts your journal content in the browser, uploads the encrypted payload to IPFS (Pinata gateway), and stores the IPFS CID in the Journal smart contract.

## Prereqs
- Node.js 18+ (or 16+ usually works, but 18 is safest)
- MetaMask extension installed in your browser
- Hardhat local node + contract deployed (see `../contracts/README.md`)

## Setup

1) Install deps
```bash
npm install
```

2) Create your env file
```bash
cp .env.local.example .env.local
```

3) Edit `.env.local` (example)
```bash
REACT_APP_BACKEND_URL=http://localhost:5050
REACT_APP_IPFS_GATEWAY=https://gateway.pinata.cloud/ipfs
REACT_APP_JOURNAL_ADDRESS=0xYourDeployedContractAddress
```

- `REACT_APP_JOURNAL_ADDRESS` should be the address printed by the deploy script (Hardhat localhost usually shows `0x5FbDB...`).

4) Start the app
```bash
npm start
```

Open http://localhost:3000

## Notes / gotchas
- If MetaMask is connected to the wrong network, the app can’t read/write the contract.
  Switch MetaMask network to **Localhost 8545** (chain id 31337).
- If you redeploy the contract, the address changes — update `REACT_APP_JOURNAL_ADDRESS`.
- Don’t commit `.env.local` to GitHub (it’s in `.gitignore`).
