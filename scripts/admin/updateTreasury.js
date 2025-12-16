/**
 * scripts/admin/updateTreasury.js
 *
 * Purpose:
 *   - Updates the treasury address of the deployed paymentfactory contract.
 *
 * Usage:
 *   npx hardhat run scripts/admin/updateTreasury.js --network <network> --newTreasury <address>
 *
 * Requirements:
 *   - Hardhat project
 *   - loadContract.js and wallet.js available
 *   - The caller's private key must be the current owner
 *
 * Notes for developers:
 *   - Expects --newTreasury argument to specify the new treasury address
 *   - Logs transaction hash and confirmation block
 */

const loadContract = require("../common/loadContract");

const FACTORY_ADDRESS = "0x0B5499e46Dc7074868E3087D7692619Bf62D968F";
const ARTIFACT_PATH = "artifacts/contracts/paymentfactory.sol/paymentfactory.json";

async function main() {
    const newTreasury = process.argv[2];

    if (!newTreasury) {
        console.error("Usage: node updateTreasury.js <newTreasuryAddress>");
        process.exit(1);
    }

    const contract = loadContract(FACTORY_ADDRESS, ARTIFACT_PATH);

    const gasLimit = await contract.updatetreasury.estimateGas(newTreasury);

    const tx = await contract.updatetreasury(newTreasury, {
        gasLimit: gasLimit * 12n / 10n
    });

    console.log("TX hash:", tx.hash);
    const receipt = await tx.wait();

    console.log("Success, included in block:", receipt.blockNumber);
}

main().catch(console.error);
