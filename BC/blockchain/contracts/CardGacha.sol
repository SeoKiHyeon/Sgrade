// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

interface INFT {
    function mintCard(address player, uint8 grade) external;
}

contract CardGacha is Ownable {
    address public nft;
    
    // 유저별 뽑기 횟수 저장 (최소 상태 저장)
    mapping(address => uint256) public userDrawCount;

    event GachaResult(address indexed user, uint8 grade, uint256 timestamp);

    constructor(address nftAddress) {
        nft = nftAddress;
    }

    /**
     * @dev 오프체인에서 결정된 가챠 결과를 온체인에 영구 기록하고 NFT를 발행합니다.
     * @param user 결과가 주어질 유저 주소
     * @param grade 결정된 등급 (1~4)
     */
    function recordGachaResult(address user, uint8 grade) external onlyOwner {
        require(grade >= 1 && grade <= 4, "Invalid grade");
        
        // 유저 뽑기 횟수 업데이트
        userDrawCount[user]++;
        
        // 카드 발행
        INFT(nft).mintCard(user, grade);
        
        // 투명성 증명을 위한 이벤트 로깅
        emit GachaResult(user, grade, block.timestamp);
    }
}