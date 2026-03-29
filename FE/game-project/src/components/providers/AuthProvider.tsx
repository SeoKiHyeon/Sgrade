"use client";

import { useAuth } from '@/hooks/useAuth';

/**
 * [SKELETON DEMO] 인증 가드 제거. mock 로그인만 수행하고 children을 그대로 렌더링.
 */
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  useAuth();
  return <>{children}</>;
}
