const fs = require("fs");
const path = require("path");
const { ethers, network, artifacts } = require("hardhat");
require("dotenv").config();

async function saveDeployment({ name, address, abi, args }) {
  const networkName = network.name; // mainnet / sepolia / hardhat / localhost
  const folder = path.join(__dirname, `../deployments/${networkName}`);
  const file = path.join(folder, `${name}.json`);

  fs.mkdirSync(folder, { recursive: true });

  const data = {
    network: networkName,
    chainId: network.config.chainId,
    address: address,
    deployer: (await ethers.getSigners())[0].address,
    blockNumber: await ethers.provider.getBlockNumber(),
    constructorArgs: args,
    abi: abi,
    version: "v1.0.0"
  };

  fs.writeFileSync(file, JSON.stringify(data, null, 2));
  console.log(`\n 已写入部署文件: ${file}`);
}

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
  const args = [TREASURY_ADDRESS, GAS_PAYER_ADDRESS, childBytecode];
  const factory = await Factory.deploy(...args);
  await factory.waitForDeployment();

  const factoryAddress = await factory.getAddress();
  console.log(`部署完成，合约地址: ${factoryAddress}`);

  const factoryArtifact = await artifacts.readArtifact("paymentfactory");

  await saveDeployment({
    name: "paymentfactory",
    address: factoryAddress,
    abi: factoryArtifact.abi,
    args
  });
}

main().catch((error) => {
  console.error("部署出错:", error);
  process.exit(1);
});
