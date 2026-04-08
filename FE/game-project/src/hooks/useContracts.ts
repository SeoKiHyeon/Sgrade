"use client";

/** Stub: 블록체인 연동 제거됨 (contest 브랜치) */
export function useContracts() {
  const stub = async () => {
    throw new Error("블록체인 기능이 비활성화되어 있습니다.");
  };

  return {
    getTokenContract: stub,
    getNFTContract: stub,
    getGachaContract: stub,
    getMarketContract: stub,
    getUpgradeContract: stub,
    getMergeContract: stub,
  };
}
