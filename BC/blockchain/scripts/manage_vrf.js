const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    console.log("Using address:", deployer.address);

    const coordinatorAddress = "0x9Ddf37159677DC2f992183421163F455488cF162";

    // ABI for VRFCoordinatorV2_5
    const coordinatorAbi = [
        "function createSubscription() external returns (uint256 subId)",
        "function fundSubscriptionWithNative(uint256 subId) external payable",
        "function getSubscription(uint256 subId) external view returns (uint96 balance, uint96 nativeBalance, uint64 reqCount, address owner, address[] consumers)"
    ];

    const coordinator = new ethers.Contract(coordinatorAddress, coordinatorAbi, deployer);

    console.log("Creating VRF v2.5 Subscription...");
    const tx = await coordinator.createSubscription();
    console.log("Transaction Hash:", tx.hash);
    const receipt = await tx.wait();

    // The subId is emitted in the SubscriptionCreated event
    // For V2.5 it should be in the receipt events
    const event = receipt.logs.find(log => log.address.toLowerCase() === coordinatorAddress.toLowerCase());
    // subId is the first topic or in the data. In V2.5 receipt.logs might need parsing.
    // Let's try to get it from the return value if possible, but ethers wait doesn't return that directly.

    // Alternative: use a more robust way to find the event
    // SubscriptionCreated (uint256 indexed subId, address owner)
    const iface = new ethers.Interface(coordinatorAbi.concat(["event SubscriptionCreated(uint256 indexed subId, address owner)"]));
    let subId;
    for (const log of receipt.logs) {
        try {
            const parsed = iface.parseLog(log);
            if (parsed.name === "SubscriptionCreated") {
                subId = parsed.args.subId;
                break;
            }
        } catch (e) { }
    }

    if (!subId) {
        throw new Error("Could not find SubscriptionCreated event in receipt");
    }

    console.log("Subscription Created! ID:", subId.toString());

    console.log("Funding subscription with 0.01 ETH...");
    const fundTx = await coordinator.fundSubscriptionWithNative(subId, { value: ethers.parseEther("0.01") });
    await fundTx.wait();
    console.log("Subscription funded with ETH.");

    console.log("\nUpdate your .env file with:");
    console.log(`SUBSCRIPTION_ID=${subId.toString()}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
