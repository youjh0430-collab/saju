/**
 * Role: 루트 레이아웃 — Pretendard 폰트, 세션 관리, 공통 헤더
 * Key Features: 폰트 로딩, NextAuth SessionProvider, Header
 * Dependencies: next-auth/react, @/components/Header
 */
import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "복덕방 — 사주로 찾는 부동산 궁합 & 인테리어 추천",
  description:
    "사주팔자와 풍수지리 기반으로 나에게 맞는 집과 인테리어를 추천받으세요.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        {/* Pretendard 폰트 CDN — 한국어 웹폰트 최적화 버전 */}
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
      </head>
      <body className="min-h-screen font-pretendard bg-background text-foreground antialiased">
        <Providers>
          <Header />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
