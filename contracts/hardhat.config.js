require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Keeping this config easy:
// Localhost works out of the box (no .env needed)
// Sepolia only turns on if you provide env vars

const SEPOLIA_URL = process.env.SEPOLIA_RPC_URL || process.env.RPC_URL || "";
const PRIVATE_KEY = process.env.PRIVATE_KEY || "";

module.exports = {
  solidity: "0.8.20",
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
    },

    // also, only add Sepolia if you actually set the env vars.
    ...(SEPOLIA_URL && PRIVATE_KEY
      ? {
          sepolia: {
            url: SEPOLIA_URL,
            accounts: [PRIVATE_KEY],
          },
        }
      : {}),
  },
};
