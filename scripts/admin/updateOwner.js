/**
 * scripts/admin/updateOwner.js
 *
 * Purpose:
 *   - Updates the owner of the deployed paymentfactory contract.
 *
 * Usage:
 *   npx hardhat run scripts/admin/updateOwner.js --network <network> --newOwner <address>
 *
 * Requirements:
 *   - Hardhat project
 *   - loadContract.js and wallet.js available
 *   - The caller's private key must be the current owner
 *
 * Notes for developers:
 *   - Expects --newOwner argument to specify the new owner address
 *   - Logs transaction hash and confirmation block
 */

const loadContract = require("../common/loadContract");

const FACTORY_ADDRESS = "0x0B5499e46Dc7074868E3087D7692619Bf62D968F";
const ARTIFACT_PATH = "artifacts/contracts/paymentfactory.sol/paymentfactory.json";

async function main() {
    const newOwner = process.argv[2];

    if (!newOwner) {
        console.error("Usage: node updateOwner.js <newOwnerAddress>");
        process.exit(1);
    }

    const contract = loadContract(FACTORY_ADDRESS, ARTIFACT_PATH);

    const gasLimit = await contract.updateowner.estimateGas(newOwner);

    const tx = await contract.updateowner(newOwner, {
        gasLimit: gasLimit * 12n / 10n
    });

    console.log("TX hash:", tx.hash);
    const receipt = await tx.wait();

    console.log("Success, included in block:", receipt.blockNumber);
}

main().catch(console.error);
