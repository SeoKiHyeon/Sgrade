"use client";

import { useAuth } from '@/hooks/useAuth';
import { useUserStore } from '@/store/useUserStore';
import { useFCMToken } from '@/hooks/useFCMToken';
import { useFCMNotification } from '@/hooks/useFCMNotification';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  useAuth();

  const { isAuthenticated, isNewUser, accessToken } = useUserStore();

  useFCMToken(accessToken);
  useFCMNotification(accessToken);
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
