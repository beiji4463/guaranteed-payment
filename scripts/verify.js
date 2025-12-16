/**
 * scripts/verify/verify_paymentfactory.js
 *
 * Purpose: Verify a deployed paymentfactory contract on Etherscan using
 * the constructor arguments stored in the deployment record.
 *
 * Usage:
 *   npx hardhat run scripts/verify.js --network <network>
 *
 * Requirements:
 *   - Hardhat + @nomiclabs/hardhat-ethers + @nomiclabs/hardhat-etherscan installed
 *   - ETHERSCAN_API_KEY (or equivalent) in .env / hardhat config
 *   - Deployment record file at: deployments/<network>/paymentfactory.json
 *
 * Notes for developers:
 *   - This script expects the deployment JSON to include at least:
 *       { "address": "...", "args": [...] }
 *     If your deployment recorder uses a different schema, adapt the parsing below.
 *   - The `contract` field passed to the verify task is the fully-qualified
 *     contract name: "contracts/<path>.sol:ContractName". Adjust if your project layout differs.
 */

const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const networkName = hre.network.name;
  const deploymentsDir = "deployments";
  const contractName = "paymentfactory"; 
  const deploymentPath = path.join(process.cwd(), deploymentsDir, networkName, `${contractName}.json`);

  console.log(`Network: ${networkName}`);
  console.log(`Looking for deployment record at: ${deploymentPath}`);

  if (!fs.existsSync(deploymentPath)) {
    throw new Error(`Deployment record not found: ${deploymentPath}
Ensure your deployment step wrote a JSON file with at least { address, args }.`);
  }

  const raw = fs.readFileSync(deploymentPath, "utf8");
  let json;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse deployment JSON: ${err.message}`);
  }

  const targetAddress = json.address;
  const constructorArgs = json.constructorArgs;

  if (!targetAddress) {
    throw new Error(`No address field found in deployment record. File must contain "address".`);
  }

  console.log(`Verifying contract ${contractName} at ${targetAddress}`);
  console.log(`Constructor args length: ${constructorArgs.length}`);

  const fullyQualifiedName = "contracts/paymentfactory.sol:paymentfactory";

  const verifyPayload = {
    address: targetAddress,
    constructorArguments: constructorArgs,
    contract: fullyQualifiedName,
  };

  try {
    await hre.run("verify:verify", verifyPayload);
    console.log("Verification submitted successfully.");
  } catch (err) {
    if (err.message && err.message.includes("Already Verified")) {
      console.log("Contract already verified according to Etherscan response.");
    } else {
      console.error("Verification failed:", err.message || err);
      throw err;
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
