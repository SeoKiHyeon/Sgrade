const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    const balance = await ethers.provider.getBalance(deployer.address);
    const ethVal = ethers.formatEther(balance);
    
    let linkVal = "Unknown";
    const linkAddress = "0x77123A4342F861C657db449bC06a3B05c104e76d";
    const abi = ["function balanceOf(address) view returns (uint256)"];
    try {
        const linkContract = new ethers.Contract(linkAddress, abi, ethers.provider);
        const linkBalance = await linkContract.balanceOf(deployer.address);
        linkVal = ethers.formatEther(linkBalance);
    } catch (e) {}

    console.log(`BALANCES_START`);
    console.log(`ADDR: ${deployer.address}`);
    console.log(`ETH: ${ethVal}`);
    console.log(`LINK: ${linkVal}`);
    console.log(`BALANCES_END`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
