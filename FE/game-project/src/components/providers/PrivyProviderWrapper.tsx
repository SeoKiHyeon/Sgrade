"use client";

import { SessionProvider } from "next-auth/react";

export default function PrivyProviderWrapper({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
