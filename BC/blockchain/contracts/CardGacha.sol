// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@chainlink/contracts/src/v0.8/vrf/interfaces/VRFCoordinatorV2Interface.sol";
import "@chainlink/contracts/src/v0.8/vrf/VRFConsumerBaseV2.sol";

interface INFT {
    function mintCard(address player, uint8 grade) external;
}

// contract CardGacha is VRFConsumerBaseV2 {

//     VRFCoordinatorV2Interface COORDINATOR;

//     uint64 subscriptionId;
//     bytes32 keyHash;

//     constructor(
//         address vrfCoordinator,
//         uint64 subId,
//         bytes32 _keyHash
//     ) VRFConsumerBaseV2(vrfCoordinator) {

//         COORDINATOR = VRFCoordinatorV2Interface(vrfCoordinator);
//         subscriptionId = subId;
//         keyHash = _keyHash;
//     }


contract CardGacha is VRFConsumerBaseV2 {

    VRFCoordinatorV2Interface COORDINATOR;

    uint64 subscriptionId;
    bytes32 keyHash;

    address public nft;

    mapping(uint256 => address) public requestPlayer;

    constructor(
        address vrf,
        uint64 subId,
        bytes32 _keyHash,
        address nftAddress
    ) VRFConsumerBaseV2(vrf){

        COORDINATOR = VRFCoordinatorV2Interface(vrf);

        subscriptionId = subId;

        keyHash = _keyHash;

        nft = nftAddress;
    }

    function drawCard() public returns(uint256 requestId){

        requestId = COORDINATOR.requestRandomWords(
            keyHash,
            subscriptionId,
            3,
            200000,
            1
        );

        requestPlayer[requestId] = msg.sender;
    }

    function fulfillRandomWords(
        uint256 requestId,
        uint256[] memory randomWords
    ) internal override {

        uint256 rand = randomWords[0] % 100;

        uint8 grade;

        if(rand < 1) grade = 4;
        else if(rand < 10) grade = 3;
        else if(rand < 40) grade = 2;
        else grade = 1;

        address player = requestPlayer[requestId];

        INFT(nft).mintCard(player, grade);
    }
}