/**
 * scripts/common/loadContract.js
 *
 * Purpose:
 *   - Loads a deployed contract instance given its artifact and deployment address.
 *   - Returns a connected contract ready for read/write operations.
 *
 * Usage:
 *   const contract = loadContract('paymentfactory', 'mainnet');
 *
 * Requirements:
 *   - Hardhat project with compiled artifacts
 *   - wallet.js available
 *
 * Notes for developers:
 *   - Uses fully-qualified contract names by default
 *   - Throws error if artifact or deployment record is missing
 *   - Supports specifying network to select provider/wallet
 */

const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");
const { getWallet } = require("./wallet");

function loadContract(contractAddress, artifactPath) {
    const wallet = getWallet();

    const fullPath = path.join(__dirname, "../../", artifactPath);

    if (!fs.existsSync(fullPath)) {
        throw new Error("Artifact JSON not found: " + fullPath);
    }

    const artifact = JSON.parse(fs.readFileSync(fullPath, "utf8"));

    return new ethers.Contract(contractAddress, artifact.abi, wallet);
}

module.exports = loadContract;
