"use client";

import { useEffect } from 'react';
import { setTokenRefresher } from '@/lib/axios';

// 게스트 로그인 모드: NextAuth 세션 동기화 없이 토큰 갱신기만 등록
// Kakao 로그인 BE 연동 완료 후 실제 인증 로직으로 교체 예정
export const useAuth = () => {
  useEffect(() => {
    setTokenRefresher(async () => null);
    return () => setTokenRefresher(null);
  }, []);

  return { authenticated: false, user: null };
};
