/**
 * scripts/common/wallet.js
 *
 * Purpose:
 *   - Provides a wallet instance connected to the selected network provider.
 *   - Supports private key management via environment variables.
 *
 * Usage:
 *   const { getWallet } = require('./wallet');
 *   const wallet = getWallet('mainnet');
 *
 * Requirements:
 *   - dotenv installed
 *   - PRIVATE_KEY in .env
 *   - provider.js available
 *
 * Notes for developers:
 *   - Designed for programmatic contract interactions in scripts
 *   - Do not commit private keys; always use environment variables
 *   - Can be extended to support multiple keys or mnemonic wallets
 */

const { ethers } = require("ethers");
require("dotenv").config();
const { getProvider } = require("./provider");

function getWallet() {
    const pk = process.env.PRIVATE_KEY;
    if (!pk) throw new Error("PRIVATE_KEY not set in .env");

    const provider = getProvider();
    return new ethers.Wallet(pk, provider);
}

module.exports = { getWallet };
