const hre = require("hardhat");

async function main() {
    console.log("Deploying NFT and Hybrid Gacha...");

    const NFT = await hre.ethers.getContractFactory("DevCardNFT");
    const nft = await NFT.deploy();
    await nft.waitForDeployment();
    const nftAddress = await nft.getAddress();
    console.log("NFT deployed to:", nftAddress);

    const Gacha = await hre.ethers.getContractFactory("CardGacha");
    const gacha = await Gacha.deploy(nftAddress);
    await gacha.waitForDeployment();
    const gachaAddress = await gacha.getAddress();
    console.log("Gacha deployed to:", gachaAddress);

    console.log("Transferring NFT ownership to Gacha contract...");
    await nft.transferOwnership(gachaAddress);
    console.log("Ownership transferred.");
    console.log(`NFT_ADDRESS=${nftAddress}`);
    console.log(`GACHA_ADDRESS=${gachaAddress}`);
    console.log("\nPlease update these in your scripts or environment if needed.");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
