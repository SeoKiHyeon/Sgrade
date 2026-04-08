"use client";

import { useAuth } from '@/hooks/useAuth';
import { useUserStore } from '@/store/useUserStore';
import { useSSENotification } from '@/hooks/useSSENotification';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  useAuth();

  const { isAuthenticated, isNewUser, accessToken } = useUserStore();

  useSSENotification(accessToken);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isAuthenticated && isNewUser === true && pathname !== '/onboarding') {
      router.push('/onboarding');
    }
    if (isAuthenticated && isNewUser === false && pathname === '/onboarding') {
      router.push('/main');
    }
  }, [isAuthenticated, isNewUser, pathname, router]);

  return <>{children}</>;
}
