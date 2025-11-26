const { ethers } = require("hardhat");

async function main() {
  // 获取部署账户
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contract with:", deployer.address);

  // 部署参数（与主网 USDT 一致）
  const initialSupply = ethers.parseUnits("1000000", 6); // 100万 USDT (6位小数)
  const name = "Tether USD";
  const symbol = "USDT";
  const decimals = 6;

  // 编译并获取合约工厂
  const TetherToken = await ethers.getContractFactory("TetherToken");

  // 部署
  const tether = await TetherToken.deploy(initialSupply, name, symbol, decimals);
  await tether.waitForDeployment();

  console.log("TetherToken deployed to:", await tether.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
