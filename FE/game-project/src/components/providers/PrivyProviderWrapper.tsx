"use client";

import { PrivyProvider } from "@privy-io/react-auth";

/**
 * [SKELETON DEMO] Privy Provider를 유지하되, 실제 인증은 useAuth에서 mock 처리.
 * 다른 페이지에서 usePrivy() 훅을 호출하므로 Provider는 필요.
 */
export default function PrivyProviderWrapper({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID || "dummy-app-id"}
      config={{
        loginMethods: ['google'],
        embeddedWallets: {
          ethereum: {
            createOnLogin: 'users-without-wallets',
          },
        },
        appearance: {
          theme: 'dark',
          accentColor: '#676FFF',
          showWalletLoginFirst: false,
        },
      }}
    >
      {children}
    </PrivyProvider>
  );
}