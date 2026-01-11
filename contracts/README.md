# Smart contract (optional)

This folder is an optional Hardhat project for deploying the `Journal` contract.

## Setup
1. Create a `.env` file (DO NOT commit it):

```bash
cp .env.example .env
# edit .env
```

2. Install deps:
```bash
npm install
```

## Compile & test
```bash
npx hardhat clean
npx hardhat compile
npx hardhat test
```

## Deploy (Sepolia)
```bash
npx hardhat run scripts/deploy.js --network sepolia
```
