const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // Deploy mock oracle (replace with real TEE/ZKP oracle in production)
  const MockOracle = await ethers.getContractFactory("MockOracle");
  const oracle = await MockOracle.deploy();
  await oracle.waitForDeployment();

  // Deploy OpacusINFT
  const ERC7857Token = await ethers.getContractFactory("ERC7857Token");
  const inft = await ERC7857Token.deploy(
    "OpacusINFT",
    "Opacus",
    await oracle.getAddress(),
    deployer.address, // defaultRoyaltyReceiver
    100 // defaultRoyaltyBps (1%)
  );
  await inft.waitForDeployment();

  console.log("Oracle deployed to:", await oracle.getAddress());
  console.log("ERC7857Token deployed to:", await inft.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});