/**
 * Role: 공통 헤더 — 로고, 네비게이션, 로그인 상태 표시
 * Key Features: 로고 클릭 시 홈 이동, 로그인/로그아웃 버튼
 * Dependencies: next-auth/react, next/link
 */
"use client";

import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Header() {
  const { data: session } = useSession();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold text-primary-600">
          사주로 찾는 집
        </Link>

        <nav className="flex items-center gap-4">
          {session ? (
            <>
              <Link
                href="/mypage"
                className="text-sm text-gray-600 hover:text-primary-600"
              >
                마이페이지
              </Link>
              <button
                onClick={() => signOut()}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200"
              >
                로그아웃
              </button>
            </>
          ) : (
            <button
              onClick={() => signIn("google")}
              className="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-700"
            >
              로그인
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
