// scripts/deploy.js
const hre = require("hardhat");
require("dotenv").config();

async function main() {
  // 1. Compile (if needed)
  await hre.run("compile");

  // 2. Grab the Factory
  const JournalFactory = await hre.ethers.getContractFactory("Journal");

  // 3. Deploy (returns a Contract with a deploymentTransaction)
  const journal = await JournalFactory.deploy();

  // 4. Wait for the deployment to be mined
  await journal.waitForDeployment();

  // 5. Log the on‐chain address
  console.log("Journal deployed at:", journal.target);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
