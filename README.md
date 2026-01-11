# Blockchain Journal (IPFS + Smart Contract)

A private journaling app where the goal is simple: you should be able to write something and store it somewhere safe so nobody can read it except you.

How it works:
- Encrypts journal text in the browser using AES
- Encrypts the AES key using MetaMask’s encryption public key
- Uploads the encrypted payload to IPFS (Pinata)
- Stores only the IPFS CID + title on-chain (`Journal.sol`)

So the blockchain never sees your plain text.

---


## Folder layout
- `Backend/` : Express API that pins JSON to Pinata/IPFS
- `contracts/` : Hardhat project with `Journal.sol`
- `FrontEnd/` : React app (MetaMask + ethers)

---

## Run locally (Hardhat)

### Terminal 1 — Backend
```bash
cd Backend
npm install
cp .env.example .env
# fill in your Pinata keys in Backend/.env
npm start
```
Backend runs on `http://localhost:5050`.

### Terminal 2 — Local blockchain
```bash
cd contracts
npm install
npm run node
```
Leave it running.

### Terminal 3 — Deploy contract
```bash
cd contracts
npm run deploy:local
```
Copy the printed contract address.

### FrontEnd setup
```bash
cd FrontEnd
npm install
cp .env.local.example .env.local
```
Now open `FrontEnd/.env.local` and set:
- `REACT_APP_JOURNAL_ADDRESS=<the address you copied>`

Start frontend:
```bash
npm start
```
Open `http://localhost:3000`.

### MetaMask setup
1) Add network:
- RPC: `http://127.0.0.1:8545`
- Chain ID: `31337`

2) Import a test account from the Hardhat node terminal (it prints private keys). That account will have 10,000 fake ETH.

---

## Deploy to Sepolia (optional)

Sepolia is nice because you can share tx hashes / contract address on a public explorer.

1) In `contracts/`, create a local `.env` (this is ignored by git):

Interactive (easiest):

```bash
cd contracts
npm run setup:sepolia
```

Or manual: copy `.env.example` to `.env` and fill:
- `SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY`
- `PRIVATE_KEY=0xYOUR_PRIVATE_KEY`

2) Deploy:
```bash
cd contracts
npm run deploy:sepolia
```

3) In `FrontEnd/.env.local` set:
- `REACT_APP_JOURNAL_ADDRESS=<sepolia address>`
- `REACT_APP_CHAIN_ID=11155111`

Restart the frontend.

---

## Notes / common gotchas

- If you switch MetaMask networks while saving, you can get a “network changed” error. Easiest fix: stay on the right network and refresh the page.

- If MetaMask/Blockaid warns that the Hardhat default address looks suspicious, just redeploy once and use the new address. (It’s a local chain, but the warning can still pop up.)

