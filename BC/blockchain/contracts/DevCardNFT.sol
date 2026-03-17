// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract DevCardNFT is ERC721, Ownable {

    uint256 public tokenCounter;

    struct Card {
        uint8 grade;
    }

    mapping(uint256 => Card) public cards;

    constructor() ERC721("DevCard", "DCARD") {}

    function mintCard(address player, uint8 grade) external onlyOwner {

        uint256 tokenId = tokenCounter;

        _safeMint(player, tokenId);

        cards[tokenId] = Card(grade);

        tokenCounter++;
    }
}