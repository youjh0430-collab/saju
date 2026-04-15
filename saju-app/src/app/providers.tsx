/**
 * Role: 클라이언트 사이드 Provider 래퍼
 * Key Features: NextAuth SessionProvider
 * Dependencies: next-auth/react
 */
"use client";

import { SessionProvider } from "next-auth/react";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
