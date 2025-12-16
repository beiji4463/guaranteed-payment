/**
 * scripts/admin/updateGasPayer.js
 *
 * Purpose:
 *   - Updates the gaspayer address of the deployed paymentfactory contract.
 *
 * Usage:
 *   npx hardhat run scripts/admin/updateGasPayer.js --network <network> --newGasPayer <address>
 *
 * Requirements:
 *   - Hardhat project
 *   - loadContract.js and wallet.js available
 *   - The caller's private key must be the current owner
 *
 * Notes for developers:
 *   - Expects --newGasPayer argument to specify the new gaspayer address
 *   - Logs transaction hash and confirmation block
 */

const loadContract = require("../common/loadContract");

const FACTORY_ADDRESS = "0x0B5499e46Dc7074868E3087D7692619Bf62D968F";
const ARTIFACT_PATH = "artifacts/contracts/paymentfactory.sol/paymentfactory.json";

async function main() {
    const newGaspayer = process.argv[2];

    if (!newGaspayer) {
        console.error("Usage: node updateGaspayer.js <newGaspayerAddress>");
        process.exit(1);
    }

    const contract = loadContract(FACTORY_ADDRESS, ARTIFACT_PATH);

    const gasLimit = await contract.updategaspayer.estimateGas(newGaspayer);

    const tx = await contract.updategaspayer(newGaspayer, {
        gasLimit: gasLimit * 12n / 10n
    });

    console.log("TX hash:", tx.hash);
    const receipt = await tx.wait();

    console.log("Success, included in block:", receipt.blockNumber);
}

main().catch(console.error);
