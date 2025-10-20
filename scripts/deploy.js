const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("deploying with:", deployer.address);

  const treasury = "0x339B4E902d7d3Ee4e2dbE748f75C0282cD6bC4c3";
  const gaspayer = "0x1Ec28dC4D41F35D261DFb687392A0cFC4197C29D";

  const childArtifact = await hre.artifacts.readArtifact("paymentchild");
  const childBytecode = childArtifact.bytecode;

  const factory = await hre.ethers.deployContract("paymentfactory", [
    treasury,
    gaspayer,
    childBytecode
  ]);

  await factory.waitForDeployment();
  console.log("factory deployed to:", await factory.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
