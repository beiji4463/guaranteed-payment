/**
 * scripts/admin/unpause.js
 *
 * Purpose:
 *   - Unpauses the deployed paymentfactory contract.
 *
 * Usage:
 *   npx hardhat run scripts/admin/unpause.js --network <network>
 *
 * Requirements:
 *   - Hardhat project
 *   - loadContract.js and wallet.js available
 *
 * Notes for developers:
 *   - Only callable by the owner as per contract's access control
 *   - Logs transaction hash and confirmation block
 */

const loadContract = require("../common/loadContract");

const FACTORY_ADDRESS = "0x0B5499e46Dc7074868E3087D7692619Bf62D968F";
const ARTIFACT_PATH = "artifacts/contracts/paymentfactory.sol/paymentfactory.json";

async function main() {
    const contract = loadContract(FACTORY_ADDRESS, ARTIFACT_PATH);

    const gasLimit = await contract.unpause.estimateGas();

    const tx = await contract.unpause({
        gasLimit: gasLimit * 12n / 10n
    });

    console.log("TX hash:", tx.hash);
    const receipt = await tx.wait();

    console.log("Success, included in block:", receipt.blockNumber);
}

main().catch(console.error);
