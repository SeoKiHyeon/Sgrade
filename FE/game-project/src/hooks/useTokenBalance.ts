"use client";

import { useCallback } from "react";

/** Stub: 블록체인 연동 제거됨 (contest 브랜치) */
export function useTokenBalance() {
  const refetch = useCallback(async () => {}, []);
  return { balance: null, isLoading: false, refetch };
}
