const hre = require("hardhat");

async function main() {
  const signers = await hre.ethers.getSigners();
  const deployer = signers[0];

  console.log("部署账户:", deployer.address);

  const USDT = await hre.ethers.getContractFactory("USDT");
  const initialSupply = hre.ethers.parseUnits("1000000", 6); // 1,000,000 USDT
  const usdt = await USDT.deploy(deployer.address, initialSupply);
  await usdt.waitForDeployment();

  console.log("USDT 部署地址:", await usdt.getAddress());

  if (signers.length > 1) {
    await usdt.mint(signers[3].address, hre.ethers.parseUnits("1000", 6));
    await usdt.mint(signers[4].address, hre.ethers.parseUnits("1000", 6));
    await usdt.mint(signers[5].address, hre.ethers.parseUnits("1000", 6));
    console.log("user3 余额:", (await usdt.balanceOf(signers[3].address)).toString());
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
