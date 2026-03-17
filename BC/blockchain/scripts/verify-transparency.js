const { ethers } = require("hardhat");

async function main() {
    console.log("--- Proof of Transparency: Gacha Statistics Verification ---");

    const gachaAddress = process.env.GACHA_ADDRESS;
    if (!gachaAddress) throw new Error("GACHA_ADDRESS not set in environment");

    const Gacha = await ethers.getContractFactory("CardGacha");
    const gacha = Gacha.attach(gachaAddress);

    console.log(`Querying events from contract: ${gachaAddress}`);

    // Query all GachaResult events
    const filter = gacha.filters.GachaResult();
    const events = await gacha.queryFilter(filter);

    const total = events.length;
    console.log(`Total Records Found: ${total}`);

    if (total === 0) {
        console.log("No records found yet.");
        return;
    }

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    events.forEach(event => {
        const grade = Number(event.args.grade);
        counts[grade]++;
    });

    console.log("\n--- Real-time Statistics ---");
    const stats = [
        { grade: 4, target: "1%", actual: ((counts[4] / total) * 100).toFixed(1) + "%", count: counts[4] },
        { grade: 3, target: "9%", actual: ((counts[3] / total) * 100).toFixed(1) + "%", count: counts[3] },
        { grade: 2, target: "30%", actual: ((counts[2] / total) * 100).toFixed(1) + "%", count: counts[2] },
        { grade: 1, target: "60%", actual: ((counts[1] / total) * 100).toFixed(1) + "%", count: counts[1] }
    ];

    console.table(stats);

    console.log("\nConclusion:");
    console.log("The data above is retrieved directly from the blockchain (On-chain Events).");
    console.log("Any user can verify this data using their own node or Etherscan.");
    console.log("-------------------------------------------------------------");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
