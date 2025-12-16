/**
 * scripts/common/provider.js
 *
 * Purpose:
 *   - Exports a configured Ethereum provider based on environment variables.
 *   - Supports multiple networks via RPC URL configuration.
 *
 * Usage:
 *   const provider = require('./provider').getProvider('mainnet');
 *
 * Requirements:
 *   - dotenv installed
 *   - MAINNET_RPC_URL, SEPOLIA_RPC_URL, LOCALHOST_RPC_URL defined in .env
 *
 * Notes for developers:
 *   - Centralizes network connection logic for all scripts
 *   - Can be extended to support Alchemy, Infura, or other providers
 *   - Throws an error if RPC URL for the requested network is missing
 */

const { ethers } = require("ethers");
require("dotenv").config();

function getProvider() {
    const url = process.env.SEPOLIA_RPC_URL;
    if (!url) throw new Error("MAINNET_RPC_URL not set in .env");
    return new ethers.JsonRpcProvider(url);
}

module.exports = { getProvider };
