const { ethers } = require("hardhat");
require("dotenv").config();

async function main() {
    const [deployer] = await ethers.getSigners();
    console.log("Starting simulation with address:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Current Sepolia ETH Balance:", ethers.formatEther(balance));

    const gachaAddress = process.env.GACHA_ADDRESS;
    if (!gachaAddress) throw new Error("GACHA_ADDRESS not set in .env");

    const Gacha = await ethers.getContractFactory("CardGacha");
    const gacha = Gacha.attach(gachaAddress);

    const iterations = 50;
    console.log(`Executing ${iterations} draws in parallel batches...`);

    const batchSize = 5; // Send 5 transactions at a time
    for (let i = 0; i < iterations; i += batchSize) {
        const batchPromises = [];
        let currentNonce = await ethers.provider.getTransactionCount(deployer.address);

        for (let j = 0; j < batchSize && (i + j) < iterations; j++) {
            const rand = Math.floor(Math.random() * 100);
            let grade;
            if (rand < 1) grade = 4;
            else if (rand < 10) grade = 3;
            else if (rand < 40) grade = 2;
            else grade = 1;

            // Send transaction and move on
            batchPromises.push(gacha.recordGachaResult(deployer.address, grade, { nonce: currentNonce++ }));
        }

        console.log(`Batch ${Math.floor(i / batchSize) + 1} sent. Waiting for confirmations...`);
        const receipts = await Promise.all(batchPromises);
        await Promise.all(receipts.map(tx => tx.wait()));
        console.log(`Progress: ${Math.min(i + batchSize, iterations)}/${iterations} recorded.`);
    }

    console.log("Simulation complete!");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
