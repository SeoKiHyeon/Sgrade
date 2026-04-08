"use client";

import { useCallback } from "react";

/** Stub: 블록체인 연동 제거됨 (contest 브랜치) */
export function useTrade() {
  const listOnChain = useCallback(async () => {
    throw new Error("블록체인 기능이 비활성화되어 있습니다.");
  }, []);

  const buyOnChain = useCallback(async () => {
    throw new Error("블록체인 기능이 비활성화되어 있습니다.");
  }, []);

  const checkAndApproveAll = useCallback(async () => {
    throw new Error("블록체인 기능이 비활성화되어 있습니다.");
  }, []);

  return { listOnChain, buyOnChain, checkAndApproveAll };
}
