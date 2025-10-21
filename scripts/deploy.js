const { ethers, network, artifacts } = require("hardhat");
require("dotenv").config();

async function main() {
  console.log("编译项目...");
  await hre.run("compile");
  console.log("编译完成\n");

  const [deployer] = await ethers.getSigners();
  console.log("网络:", network.name);
  console.log("部署人:", deployer.address);

  const { TREASURY_ADDRESS, GAS_PAYER_ADDRESS } = process.env;
  if (!TREASURY_ADDRESS || !GAS_PAYER_ADDRESS)
    throw new Error("缺少环境变量 TREASURY_ADDRESS 或 GAS_PAYER_ADDRESS");

  // 读取子合约字节码
  const childArtifact = await artifacts.readArtifact("paymentchild");
  const childBytecode = childArtifact.bytecode;

  console.log("开始部署 paymentfactory...");
  const Factory = await ethers.getContractFactory("paymentfactory");
  const factory = await Factory.deploy(TREASURY_ADDRESS, GAS_PAYER_ADDRESS, childBytecode);
  await factory.waitForDeployment();

  const factoryAddress = await factory.getAddress();
  console.log(`部署完成，合约地址: ${factoryAddress}`);
}

main().catch((error) => {
  console.error("部署出错:", error);
  process.exit(1);
});
