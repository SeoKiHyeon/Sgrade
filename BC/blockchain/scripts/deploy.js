const hre = require("hardhat");

async function main() {

  const NFT = await hre.ethers.getContractFactory("DevCardNFT");
  const nft = await NFT.deploy();

  await nft.waitForDeployment();

  console.log("NFT deployed:", await nft.getAddress());

  const Gacha = await hre.ethers.getContractFactory("CardGacha");

  const gacha = await Gacha.deploy(
      process.env.VRF_COORDINATOR,
      process.env.SUB_ID,
      process.env.KEY_HASH,
      await nft.getAddress()
  );

  await gacha.waitForDeployment();

  console.log("Gacha deployed:", await gacha.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});