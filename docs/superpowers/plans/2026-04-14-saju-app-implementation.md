# 사주 기반 부동산/인테리어 추천 앱 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 사주팔자와 풍수지리를 기반으로 부동산 궁합 확인 및 인테리어 배치를 추천하는 풀스택 Next.js 웹앱 구현

**Architecture:** Next.js 15 App Router 풀스택 구조. 클라이언트는 Tailwind CSS로 모던/미니멀 UI 구현, 서버는 API Routes에서 Vercel AI SDK로 OpenAI GPT-4o 호출. Supabase를 DB/Storage로 사용하고, NextAuth.js로 구글 로그인 처리. 카카오맵/다음 주소 API로 부동산 위치 및 주변 환경 분석.

**Tech Stack:** Next.js 15, Tailwind CSS, Vercel AI SDK v6, OpenAI GPT-5.4 (via AI Gateway), NextAuth.js, Supabase, 카카오맵 API, 다음 주소 API

---

## 파일 구조

```
saju-app/
├── .env.local                          # 환경 변수 (API 키)
├── .gitignore
├── next.config.ts                      # Next.js 설정
├── tailwind.config.ts                  # Tailwind 설정
├── tsconfig.json
├── package.json
├── postcss.config.mjs
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # 루트 레이아웃 (Pretendard 폰트, 글로벌 스타일)
│   │   ├── page.tsx                    # 랜딩 페이지
│   │   ├── globals.css                 # Tailwind 글로벌 CSS
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx                # 로그인 / 비회원 선택
│   │   │
│   │   ├── saju/
│   │   │   ├── input/
│   │   │   │   └── page.tsx            # 사주 정보 입력 폼
│   │   │   └── result/
│   │   │       └── page.tsx            # 사주 분석 결과 + 분기 버튼
│   │   │
│   │   ├── property/
│   │   │   └── page.tsx                # 부동산 궁합 (주소 입력 + 지도 + 결과)
│   │   │
│   │   ├── interior/
│   │   │   └── page.tsx                # 인테리어 추천 (도면 업로드 + 결과)
│   │   │
│   │   ├── mypage/
│   │   │   └── page.tsx                # 마이페이지 (회원 전용)
│   │   │
│   │   └── api/
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts        # NextAuth.js 핸들러
│   │       ├── saju/
│   │       │   └── route.ts            # 사주 분석 AI 호출
│   │       ├── property/
│   │       │   └── route.ts            # 부동산 궁합 AI 호출
│   │       ├── interior/
│   │       │   └── route.ts            # 인테리어 추천 AI 호출 (Vision)
│   │       └── upload/
│   │           └── route.ts            # 도면 이미지 Supabase Storage 업로드
│   │
│   ├── components/
│   │   ├── Header.tsx                  # 공통 헤더 (로고, 로그인 상태)
│   │   ├── FiveElementChart.tsx        # 오행 비율 차트 컴포넌트
│   │   ├── FourPillarsDisplay.tsx      # 사주팔자 한자 표시 컴포넌트
│   │   ├── AddressSearch.tsx           # 다음 주소 검색 컴포넌트
│   │   ├── KakaoMap.tsx               # 카카오맵 표시 컴포넌트
│   │   ├── FloorPlanUploader.tsx       # 도면 이미지 업로드 (드래그앤드롭)
│   │   └── StreamingResult.tsx         # AI 스트리밍 응답 표시 컴포넌트
│   │
│   ├── lib/
│   │   ├── supabase.ts                # Supabase 클라이언트 설정
│   │   ├── auth.ts                    # NextAuth 설정 (구글 provider)
│   │   └── prompts.ts                 # AI 시스템 프롬프트 (사주/부동산/인테리어)
│   │
│   └── types/
│       └── index.ts                   # TypeScript 타입 정의
│
├── public/
│   └── images/                        # 정적 이미지
│
└── tests/
    ├── lib/
    │   └── prompts.test.ts            # 프롬프트 구조 테스트
    ├── api/
    │   ├── saju.test.ts               # 사주 API 테스트
    │   ├── property.test.ts           # 부동산 API 테스트
    │   └── interior.test.ts           # 인테리어 API 테스트
    └── components/
        ├── FiveElementChart.test.tsx   # 오행 차트 테스트
        └── AddressSearch.test.tsx      # 주소 검색 테스트
```

---

## Task 1: 프로젝트 초기 설정

**Files:**
- Create: `saju-app/package.json`, `saju-app/next.config.ts`, `saju-app/tailwind.config.ts`, `saju-app/tsconfig.json`, `saju-app/.env.local`, `saju-app/.gitignore`
- Create: `saju-app/src/app/layout.tsx`, `saju-app/src/app/globals.css`, `saju-app/src/app/page.tsx`

- [ ] **Step 1: Next.js 프로젝트 생성**

```bash
cd "/Users/gina-i/Desktop/PM-AI-lab/동아리 과제/05. 사주"
npx create-next-app@latest saju-app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Expected: `saju-app/` 디렉토리 생성, package.json에 next, react, tailwindcss 포함

- [ ] **Step 2: 필수 패키지 설치**

```bash
cd saju-app
npm install ai @ai-sdk/openai next-auth @supabase/supabase-js
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react
```

- [ ] **Step 3: 환경 변수 파일 생성**

`.env.local` 파일 생성:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# 카카오맵
NEXT_PUBLIC_KAKAO_MAP_API_KEY=your_kakao_map_api_key_here
```

- [ ] **Step 4: Vitest 설정**

`saju-app/vitest.config.ts` 생성:

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

`saju-app/tests/setup.ts` 생성:

```typescript
import '@testing-library/jest-dom/vitest'
```

package.json에 test 스크립트 추가:

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

- [ ] **Step 5: Pretendard 폰트 적용 및 루트 레이아웃 설정**

`saju-app/src/app/layout.tsx`:

```tsx
/**
 * Role: 루트 레이아웃 — Pretendard 폰트, 글로벌 메타 설정
 * Key Features: 폰트 로딩, 메타데이터, 공통 레이아웃 구조
 * Dependencies: next/font, globals.css
 */
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "사주로 찾는 집 — 부동산 궁합 & 인테리어 추천",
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
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
      </head>
      <body className="font-pretendard bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
```

`saju-app/tailwind.config.ts`에 Pretendard 폰트 추가:

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        pretendard: ["Pretendard", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
      },
      colors: {
        primary: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
        },
        // 오행 색상
        wood: "#22c55e",
        fire: "#ef4444",
        earth: "#eab308",
        metal: "#e5e7eb",
        water: "#3b82f6",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 6: 개발 서버 실행 확인**

```bash
cd saju-app && npm run dev
```

Expected: http://localhost:3000 에서 기본 페이지 렌더링 확인

- [ ] **Step 7: 커밋**

```bash
git add .
git commit -m "Init Next.js project with Tailwind, Vitest, Pretendard — 프로젝트 초기 설정"
```

---

## Task 2: TypeScript 타입 정의

**Files:**
- Create: `saju-app/src/types/index.ts`
- Test: `saju-app/tests/types.test.ts`

- [ ] **Step 1: 테스트 작성**

`saju-app/tests/types.test.ts`:

```typescript
/**
 * Role: 타입 정의 유효성 검증
 * Key Features: 사주/부동산/인테리어 타입 구조 확인
 * Dependencies: @/types
 */
import { describe, it, expect } from "vitest";
import type {
  SajuInput,
  SajuAnalysis,
  PropertyResult,
  InteriorResult,
  FiveElements,
} from "@/types";

describe("타입 정의", () => {
  it("SajuInput은 필수 필드를 가진다", () => {
    const input: SajuInput = {
      birthDate: "1990-01-15",
      birthTime: "자시",
      isLunar: false,
      gender: "남",
    };
    expect(input.birthDate).toBe("1990-01-15");
    expect(input.birthTime).toBe("자시");
    expect(input.isLunar).toBe(false);
    expect(input.gender).toBe("남");
  });

  it("SajuAnalysis는 오행 비율과 용신을 포함한다", () => {
    const analysis: SajuAnalysis = {
      fourPillars: { year: "甲子", month: "丙寅", day: "戊午", hour: "壬子" },
      fiveElements: { wood: 2, fire: 3, earth: 1, metal: 1, water: 1 },
      yongsin: "수(水)",
      currentLuck: "2024-2033 대운: 壬申",
      summary: "화 기운이 강합니다",
      favorableDirection: "북쪽",
      favorableColors: ["검정", "파랑"],
      avoidDirection: "남쪽",
    };
    expect(analysis.fiveElements.fire).toBe(3);
    expect(analysis.yongsin).toBe("수(水)");
  });

  it("PropertyResult는 점수와 분석을 포함한다", () => {
    const result: PropertyResult = {
      score: 82,
      direction: "남향",
      surroundingAnalysis: "배산임수 구조",
      strengths: ["안정적인 지형"],
      cautions: ["화 기운 과다"],
      remedies: ["수 관련 소품 배치"],
    };
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it("InteriorResult는 방 배열과 일반 팁을 포함한다", () => {
    const result: InteriorResult = {
      rooms: [
        {
          name: "큰 방",
          recommendedUse: "침실",
          furniture: "침대 북쪽 배치",
          colors: ["파랑"],
          plants: "산세베리아",
          decor: ["도자기 화병"],
          avoid: "붉은 커튼 피할 것",
        },
      ],
      generalTips: "현관에 수반 배치",
    };
    expect(result.rooms).toHaveLength(1);
    expect(result.rooms[0].name).toBe("큰 방");
  });
});
```

- [ ] **Step 2: 테스트 실행 — 실패 확인**

```bash
cd saju-app && npx vitest run tests/types.test.ts
```

Expected: FAIL — 모듈 `@/types`를 찾을 수 없음

- [ ] **Step 3: 타입 정의 구현**

`saju-app/src/types/index.ts`:

```typescript
/**
 * Role: 앱 전체에서 사용하는 TypeScript 타입 정의
 * Key Features: 사주 입력/분석, 부동산 궁합, 인테리어 추천 타입
 * Dependencies: 없음
 */

/** 시주 (태어난 시간) */
export type BirthTime =
  | "자시" | "축시" | "인시" | "묘시" | "진시" | "사시"
  | "오시" | "미시" | "신시" | "유시" | "술시" | "해시"
  | "모름";

/** 사주 입력 데이터 */
export interface SajuInput {
  birthDate: string;       // YYYY-MM-DD
  birthTime: BirthTime;
  isLunar: boolean;
  gender: "남" | "여";
}

/** 오행 비율 */
export interface FiveElements {
  wood: number;
  fire: number;
  earth: number;
  metal: number;
  water: number;
}

/** 사주팔자 (년주/월주/일주/시주) */
export interface FourPillars {
  year: string;
  month: string;
  day: string;
  hour: string;
}

/** AI 사주 분석 결과 */
export interface SajuAnalysis {
  fourPillars: FourPillars;
  fiveElements: FiveElements;
  yongsin: string;
  currentLuck: string;
  summary: string;
  favorableDirection: string;
  favorableColors: string[];
  avoidDirection: string;
}

/** AI 부동산 궁합 결과 */
export interface PropertyResult {
  score: number;
  direction: string;
  surroundingAnalysis: string;
  strengths: string[];
  cautions: string[];
  remedies: string[];
}

/** 방별 인테리어 추천 */
export interface RoomRecommendation {
  name: string;
  recommendedUse: string;
  furniture: string;
  colors: string[];
  plants: string;
  decor: string[];
  avoid: string;
}

/** AI 인테리어 추천 결과 */
export interface InteriorResult {
  rooms: RoomRecommendation[];
  generalTips: string;
}

/** Supabase DB: saju_profiles 행 */
export interface SajuProfileRow {
  id: string;
  user_id: string | null;
  session_id: string;
  birth_date: string;
  birth_time: string;
  is_lunar: boolean;
  gender: string;
  analysis: SajuAnalysis | null;
  created_at: string;
}

/** Supabase DB: property_results 행 */
export interface PropertyResultRow {
  id: string;
  saju_id: string;
  address: string;
  lat: number;
  lng: number;
  surroundings: Record<string, unknown> | null;
  analysis: PropertyResult | null;
  score: number | null;
  created_at: string;
}

/** Supabase DB: interior_results 행 */
export interface InteriorResultRow {
  id: string;
  saju_id: string;
  floor_plan_url: string;
  analysis: InteriorResult | null;
  created_at: string;
}
```

- [ ] **Step 4: 테스트 실행 — 통과 확인**

```bash
cd saju-app && npx vitest run tests/types.test.ts
```

Expected: PASS — 모든 타입 테스트 통과

- [ ] **Step 5: 커밋**

```bash
git add .
git commit -m "Add TypeScript type definitions — 사주/부동산/인테리어 타입 정의"
```

---

## Task 3: Supabase 클라이언트 + NextAuth 설정

**Files:**
- Create: `saju-app/src/lib/supabase.ts`
- Create: `saju-app/src/lib/auth.ts`
- Create: `saju-app/src/app/api/auth/[...nextauth]/route.ts`

- [ ] **Step 1: Supabase 클라이언트 생성**

`saju-app/src/lib/supabase.ts`:

```typescript
/**
 * Role: Supabase 클라이언트 인스턴스 생성
 * Key Features: 브라우저/서버 환경에서 사용 가능한 클라이언트
 * Dependencies: @supabase/supabase-js
 */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

- [ ] **Step 2: NextAuth 설정**

`saju-app/src/lib/auth.ts`:

```typescript
/**
 * Role: NextAuth.js 인증 설정
 * Key Features: 구글 소셜 로그인, Supabase에 사용자 정보 저장
 * Dependencies: next-auth, @/lib/supabase
 */
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { supabase } from "./supabase";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      // Supabase에 사용자 upsert
      const { error } = await supabase
        .from("users")
        .upsert(
          {
            id: user.id,
            email: user.email,
            name: user.name,
            provider: "google",
          },
          { onConflict: "id" }
        );

      if (error) {
        console.error("사용자 저장 실패:", error);
        return false;
      }
      return true;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.sub;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
```

- [ ] **Step 3: NextAuth API 라우트 생성**

`saju-app/src/app/api/auth/[...nextauth]/route.ts`:

```typescript
/**
 * Role: NextAuth.js API 라우트 핸들러
 * Key Features: GET/POST 요청 처리
 * Dependencies: next-auth, @/lib/auth
 */
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
```

- [ ] **Step 4: 커밋**

```bash
git add .
git commit -m "Add Supabase client and NextAuth Google login — 인증 및 DB 연결 설정"
```

---

## Task 4: AI 시스템 프롬프트 정의

**Files:**
- Create: `saju-app/src/lib/prompts.ts`
- Test: `saju-app/tests/lib/prompts.test.ts`

- [ ] **Step 1: 프롬프트 테스트 작성**

`saju-app/tests/lib/prompts.test.ts`:

```typescript
/**
 * Role: AI 시스템 프롬프트 구조 검증
 * Key Features: 프롬프트가 필수 지시사항을 포함하는지 확인
 * Dependencies: @/lib/prompts
 */
import { describe, it, expect } from "vitest";
import {
  getSajuSystemPrompt,
  getPropertySystemPrompt,
  getInteriorSystemPrompt,
} from "@/lib/prompts";

describe("사주 분석 프롬프트", () => {
  it("오행 분석 지시를 포함한다", () => {
    const prompt = getSajuSystemPrompt();
    expect(prompt).toContain("오행");
    expect(prompt).toContain("용신");
    expect(prompt).toContain("대운");
  });

  it("JSON 응답 형식을 지시한다", () => {
    const prompt = getSajuSystemPrompt();
    expect(prompt).toContain("JSON");
    expect(prompt).toContain("fourPillars");
    expect(prompt).toContain("fiveElements");
  });
});

describe("부동산 궁합 프롬프트", () => {
  it("풍수 분석 지시를 포함한다", () => {
    const prompt = getPropertySystemPrompt();
    expect(prompt).toContain("풍수");
    expect(prompt).toContain("방위");
    expect(prompt).toContain("score");
  });
});

describe("인테리어 추천 프롬프트", () => {
  it("도면 분석 및 배치 추천 지시를 포함한다", () => {
    const prompt = getInteriorSystemPrompt();
    expect(prompt).toContain("도면");
    expect(prompt).toContain("가구");
    expect(prompt).toContain("식물");
    expect(prompt).toContain("rooms");
  });
});
```

- [ ] **Step 2: 테스트 실행 — 실패 확인**

```bash
cd saju-app && npx vitest run tests/lib/prompts.test.ts
```

Expected: FAIL — 모듈 `@/lib/prompts`를 찾을 수 없음

- [ ] **Step 3: 프롬프트 구현**

`saju-app/src/lib/prompts.ts`:

```typescript
/**
 * Role: AI 호출 시 사용하는 시스템 프롬프트 정의
 * Key Features: 사주 분석, 부동산 궁합, 인테리어 추천 프롬프트
 * Dependencies: 없음
 * Notes: 프롬프트 수정 시 응답 JSON 구조가 types/index.ts와 일치하는지 확인 필요
 */

/** 사주 분석용 시스템 프롬프트 */
export function getSajuSystemPrompt(): string {
  return `당신은 사주팔자 전문가입니다. 사용자의 생년월일시를 기반으로 사주를 분석합니다.

## 분석 원칙
- 천간(天干)과 지지(地支)로 사주팔자(년주, 월주, 일주, 시주)를 세운다
- 오행(목/화/토/금/수)의 비율을 분석한다
- 일간(日干)을 기준으로 용신(用神)을 판단한다
- 현재 대운(大運)과 세운(歲運)을 해석한다
- 부족한 기운을 보충할 유리한 방위와 색상을 제안한다

## 오행 상생상극
- 상생: 목→화→토→금→수→목
- 상극: 목→토→수→화→금→목

## 용신 판단
- 일간이 강하면 설기(泄氣)하거나 극(克)하는 오행이 용신
- 일간이 약하면 생(生)하거나 도와주는 오행이 용신

## 대운/세운
- 현재 연도 기준으로 대운과 세운을 해석한다
- 대운은 10년 단위, 세운은 매년 변화

## 방위와 오행의 대응
- 동쪽: 목(木) / 남쪽: 화(火) / 중앙: 토(土) / 서쪽: 금(金) / 북쪽: 수(水)

## 색상과 오행의 대응
- 목: 초록, 청록 / 화: 빨강, 주황 / 토: 노랑, 갈색 / 금: 흰색, 은색 / 수: 검정, 파랑

## 시간을 모르는 경우
- 시주를 "모름"으로 표시하고, 년주/월주/일주만으로 분석한다
- 시주 없이도 대략적인 오행 비율과 용신 판단은 가능하다고 안내한다

## 음력 처리
- 사용자가 음력을 선택한 경우, 음력 날짜를 양력으로 변환하여 사주를 세운다

## 응답 형식
반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트를 포함하지 마세요.

{
  "fourPillars": { "year": "간지", "month": "간지", "day": "간지", "hour": "간지 또는 모름" },
  "fiveElements": { "wood": 숫자, "fire": 숫자, "earth": 숫자, "metal": 숫자, "water": 숫자 },
  "yongsin": "용신 오행(한자)",
  "currentLuck": "현재 대운과 세운 설명",
  "summary": "전체 사주 해석 요약 (3-5문장)",
  "favorableDirection": "유리한 방위",
  "favorableColors": ["추천 색상1", "추천 색상2", "추천 색상3"],
  "avoidDirection": "불리한 방위"
}`;
}

/** 부동산 궁합용 시스템 프롬프트 */
export function getPropertySystemPrompt(): string {
  return `당신은 풍수지리와 사주 전문가입니다. 사용자의 사주 분석 결과와 부동산 주변 환경 정보를 기반으로 궁합을 분석합니다.

## 분석 원칙
- 사용자의 용신(用神)과 부동산의 방위/지형을 대조한다
- 배산임수(背山臨水) 등 전통 풍수 원칙을 적용한다
- 주변 환경(산, 하천, 도로, 건물)이 기(氣)의 흐름에 미치는 영향을 분석한다
- 궁합 score는 0-100점으로 산정한다

## 풍수 기본 원칙
- 배산임수: 뒤에 산, 앞에 물이 있으면 길지(吉地)
- 좌청룡 우백호: 좌측에 낮은 산, 우측에 높은 산이 있으면 좋다
- 직선 도로가 집을 향하면 살기(殺氣)가 들어올 수 있다
- 큰 도로 옆은 기가 흩어진다
- T자 교차로 끝에 위치한 집은 좋지 않다

## 방위와 사주의 궁합
- 용신이 수(水)인 사람: 북향이 유리, 남향 주의
- 용신이 화(火)인 사람: 남향이 유리, 북향 주의
- 용신이 목(木)인 사람: 동향이 유리, 서향 주의
- 용신이 금(金)인 사람: 서향이 유리, 동향 주의
- 용신이 토(土)인 사람: 중앙이나 남서/북동이 유리

## 점수 산정 기준
- 방위 궁합: 30점
- 지형/환경 풍수: 30점
- 대운/세운과의 조화: 20점
- 종합 기 흐름: 20점

## 응답 형식
반드시 아래 JSON 형식으로만 응답하세요.

{
  "score": 점수(0-100),
  "direction": "집의 향(남향/북향 등)",
  "surroundingAnalysis": "주변 환경 풍수 분석 (3-5문장)",
  "strengths": ["장점1", "장점2", "장점3"],
  "cautions": ["주의점1", "주의점2"],
  "remedies": ["보완 방법1", "보완 방법2", "보완 방법3"]
}`;
}

/** 인테리어 추천용 시스템 프롬프트 */
export function getInteriorSystemPrompt(): string {
  return `당신은 풍수 인테리어 전문가입니다. 사용자의 사주 분석 결과와 집 도면 이미지를 기반으로 방별 인테리어를 추천합니다.

## 분석 원칙
- 도면에서 각 방의 위치, 크기, 방향을 파악한다
- 사용자의 용신에 맞는 방 용도를 추천한다
- 가구 배치 방향은 풍수 원칙에 따른다
- 색상, 소재, 식물, 소품까지 구체적으로 추천한다

## 도면 분석 방법
- 도면 이미지에서 방 개수, 크기, 위치를 파악한다
- 현관, 거실, 주방, 화장실 등 고정 공간을 먼저 식별한다
- 나머지 방의 용도를 사주에 맞게 추천한다

## 풍수 인테리어 원칙
- 침실: 침대 머리는 용신 방위를 향하게 배치
- 서재: 책상은 문을 볼 수 있는 위치, 용신 방위 고려
- 거실: 소파는 현관이 보이는 위치에 배치
- 현관: 밝고 깨끗하게, 거울은 현관 정면 피할 것
- 주방: 수(水)와 화(火)가 충돌하지 않도록 배치

## 식물 추천 기준
- 목(木) 보강: 대형 관엽식물 (몬스테라, 고무나무)
- 화(火) 보강: 꽃이 피는 식물 (장미, 안스리움)
- 토(土) 보강: 다육식물, 선인장
- 금(金) 보강: 흰 꽃 식물 (백합, 치자)
- 수(水) 보강: 수경식물, 산세베리아

## 소품 추천 기준
- 목: 나무 소재 가구, 대나무 소품
- 화: 캔들, 조명, 붉은 계열 소품
- 토: 도자기, 흙 화분, 크리스탈
- 금: 금속 프레임, 은색/금색 소품
- 수: 수반, 분수, 유리 소품, 거울

## 응답 형식
반드시 아래 JSON 형식으로만 응답하세요.

{
  "rooms": [
    {
      "name": "방 이름 (위치 포함, 예: 큰 방 (남동쪽))",
      "recommendedUse": "추천 용도",
      "furniture": "주요 가구 배치 방향 및 위치 설명",
      "colors": ["추천 색상1", "추천 색상2"],
      "plants": "추천 식물과 이유",
      "decor": ["추천 소품1", "추천 소품2"],
      "avoid": "피해야 할 배치나 소품"
    }
  ],
  "generalTips": "집 전체에 대한 풍수 인테리어 팁 (2-3문장)"
}`;
}
```

- [ ] **Step 4: 테스트 실행 — 통과 확인**

```bash
cd saju-app && npx vitest run tests/lib/prompts.test.ts
```

Expected: PASS — 모든 프롬프트 테스트 통과

- [ ] **Step 5: 커밋**

```bash
git add .
git commit -m "Add AI system prompts for saju/property/interior — 사주/풍수 분석 프롬프트 정의"
```

---

## Task 5: 공통 컴포넌트 — Header

**Files:**
- Create: `saju-app/src/components/Header.tsx`

- [ ] **Step 1: Header 컴포넌트 구현**

`saju-app/src/components/Header.tsx`:

```tsx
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
```

- [ ] **Step 2: 루트 레이아웃에 SessionProvider + Header 추가**

`saju-app/src/app/layout.tsx` 업데이트 — body 내부를 SessionProvider로 감싸고 Header 추가:

```tsx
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
  title: "사주로 찾는 집 — 부동산 궁합 & 인테리어 추천",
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
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
      </head>
      <body className="font-pretendard bg-gray-50 text-gray-900 antialiased">
        <Providers>
          <Header />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
```

`saju-app/src/app/providers.tsx` 생성:

```tsx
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
```

- [ ] **Step 3: 커밋**

```bash
git add .
git commit -m "Add Header component and SessionProvider — 공통 헤더 및 세션 관리"
```

---

## Task 6: 랜딩 페이지

**Files:**
- Create: `saju-app/src/app/page.tsx`

- [ ] **Step 1: 랜딩 페이지 구현**

`saju-app/src/app/page.tsx`:

```tsx
/**
 * Role: 랜딩 페이지 — 서비스 소개 및 시작하기 CTA
 * Key Features: 서비스 설명, 핵심 기능 카드 3개, CTA 버튼
 * Dependencies: next/link
 */
import Link from "next/link";

const features = [
  {
    title: "사주 분석",
    description: "생년월일시 기반 오행 분석과 용신 판단으로 나의 기운을 파악합니다.",
    icon: "☯",
  },
  {
    title: "부동산 궁합",
    description: "주소 입력만으로 집의 풍수와 나의 사주가 얼마나 잘 맞는지 확인합니다.",
    icon: "🏠",
  },
  {
    title: "인테리어 추천",
    description: "도면을 업로드하면 사주에 맞는 방 배치와 소품을 추천합니다.",
    icon: "🪴",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">
      {/* 히어로 섹션 */}
      <section className="py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          사주로 찾는
          <br />
          <span className="text-primary-600">나에게 맞는 집과 인테리어</span>
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          사주팔자와 풍수지리를 기반으로 부동산 궁합 확인과 인테리어 배치를
          추천받으세요.
        </p>
        <Link
          href="/login"
          className="mt-8 inline-block rounded-xl bg-primary-600 px-8 py-3 text-lg font-semibold text-white shadow-lg hover:bg-primary-700 transition-colors"
        >
          시작하기
        </Link>
      </section>

      {/* 기능 카드 */}
      <section className="grid w-full max-w-3xl gap-6 sm:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm"
          >
            <div className="text-4xl">{feature.icon}</div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              {feature.title}
            </h3>
            <p className="mt-2 text-sm text-gray-600">{feature.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
```

- [ ] **Step 2: 개발 서버에서 확인**

```bash
cd saju-app && npm run dev
```

Expected: http://localhost:3000 에서 랜딩 페이지 렌더링

- [ ] **Step 3: 커밋**

```bash
git add .
git commit -m "Add landing page — 서비스 소개 및 기능 카드"
```

---

## Task 7: 로그인 페이지

**Files:**
- Create: `saju-app/src/app/login/page.tsx`

- [ ] **Step 1: 로그인 페이지 구현**

`saju-app/src/app/login/page.tsx`:

```tsx
/**
 * Role: 로그인 / 비회원 선택 페이지
 * Key Features: 구글 소셜 로그인, 비회원 모드 진입
 * Dependencies: next-auth/react, next/link
 */
"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <h2 className="text-center text-2xl font-bold text-gray-900">
          로그인
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          로그인하면 분석 결과를 저장할 수 있어요
        </p>

        <button
          onClick={() => signIn("google", { callbackUrl: "/saju/input" })}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Google로 로그인
        </button>

        <div className="my-6 flex items-center">
          <div className="flex-1 border-t border-gray-200" />
          <span className="px-4 text-xs text-gray-400">또는</span>
          <div className="flex-1 border-t border-gray-200" />
        </div>

        <Link
          href="/saju/input"
          className="block w-full rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
        >
          비회원으로 시작하기
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add .
git commit -m "Add login page — 구글 로그인 + 비회원 선택"
```

---

## Task 8: 사주 입력 페이지

**Files:**
- Create: `saju-app/src/app/saju/input/page.tsx`

- [ ] **Step 1: 사주 입력 폼 구현**

`saju-app/src/app/saju/input/page.tsx`:

```tsx
/**
 * Role: 사주 정보 입력 폼
 * Key Features: 생년월일, 양력/음력, 시주, 성별 입력 → 결과 페이지로 이동
 * Dependencies: next/navigation, @/types
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BirthTime } from "@/types";

const BIRTH_TIMES: { value: BirthTime; label: string; range: string }[] = [
  { value: "자시", label: "자시 (子時)", range: "23:00~01:00" },
  { value: "축시", label: "축시 (丑時)", range: "01:00~03:00" },
  { value: "인시", label: "인시 (寅時)", range: "03:00~05:00" },
  { value: "묘시", label: "묘시 (卯時)", range: "05:00~07:00" },
  { value: "진시", label: "진시 (辰時)", range: "07:00~09:00" },
  { value: "사시", label: "사시 (巳時)", range: "09:00~11:00" },
  { value: "오시", label: "오시 (午時)", range: "11:00~13:00" },
  { value: "미시", label: "미시 (未時)", range: "13:00~15:00" },
  { value: "신시", label: "신시 (申時)", range: "15:00~17:00" },
  { value: "유시", label: "유시 (酉時)", range: "17:00~19:00" },
  { value: "술시", label: "술시 (戌時)", range: "19:00~21:00" },
  { value: "해시", label: "해시 (亥時)", range: "21:00~23:00" },
  { value: "모름", label: "모름", range: "" },
];

export default function SajuInputPage() {
  const router = useRouter();
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState<BirthTime>("모름");
  const [isLunar, setIsLunar] = useState(false);
  const [gender, setGender] = useState<"남" | "여">("남");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate) return;

    setIsLoading(true);

    // 쿼리 파라미터로 사주 입력 정보를 result 페이지에 전달
    const params = new URLSearchParams({
      birthDate,
      birthTime,
      isLunar: String(isLunar),
      gender,
    });

    router.push(`/saju/result?${params.toString()}`);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-900">사주 정보 입력</h2>
        <p className="mt-2 text-sm text-gray-600">
          정확한 분석을 위해 생년월일시를 입력해주세요
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* 생년월일 */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              생년월일
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              required
              className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {/* 양력/음력 */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              달력 구분
            </label>
            <div className="mt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setIsLunar(false)}
                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  !isLunar
                    ? "border-primary-500 bg-primary-50 text-primary-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                양력
              </button>
              <button
                type="button"
                onClick={() => setIsLunar(true)}
                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  isLunar
                    ? "border-primary-500 bg-primary-50 text-primary-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                음력
              </button>
            </div>
          </div>

          {/* 태어난 시간 */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              태어난 시간
            </label>
            <select
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value as BirthTime)}
              className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              {BIRTH_TIMES.map((time) => (
                <option key={time.value} value={time.value}>
                  {time.label}
                  {time.range ? ` (${time.range})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* 성별 */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              성별
            </label>
            <div className="mt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setGender("남")}
                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  gender === "남"
                    ? "border-primary-500 bg-primary-50 text-primary-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                남성
              </button>
              <button
                type="button"
                onClick={() => setGender("여")}
                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  gender === "여"
                    ? "border-primary-500 bg-primary-50 text-primary-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                여성
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!birthDate || isLoading}
            className="w-full rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 transition-colors"
          >
            {isLoading ? "분석 중..." : "사주 분석하기"}
          </button>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add .
git commit -m "Add saju input page — 사주 정보 입력 폼"
```

---

## Task 9: 사주 분석 API + 오행 차트/사주 표시 컴포넌트

**Files:**
- Create: `saju-app/src/app/api/saju/route.ts`
- Create: `saju-app/src/components/FiveElementChart.tsx`
- Create: `saju-app/src/components/FourPillarsDisplay.tsx`

- [ ] **Step 1: 사주 분석 API 라우트 구현**

`saju-app/src/app/api/saju/route.ts`:

```typescript
/**
 * Role: 사주 분석 AI API 엔드포인트
 * Key Features: OpenAI GPT-4o 호출, Vercel AI SDK 스트리밍 응답
 * Dependencies: ai, @ai-sdk/openai, @/lib/prompts
 */
import { streamText } from "ai";
import { getSajuSystemPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const { birthDate, birthTime, isLunar, gender } = await request.json();

  const userMessage = `생년월일: ${birthDate} (${isLunar ? "음력" : "양력"})
태어난 시간: ${birthTime}
성별: ${gender}
현재 연도: ${new Date().getFullYear()}

위 정보를 기반으로 사주팔자를 분석해주세요.`;

  const result = streamText({
    model: "openai/gpt-5.4",
    system: getSajuSystemPrompt(),
    messages: [{ role: "user", content: userMessage }],
  });

  return result.toTextStreamResponse();
}
```

- [ ] **Step 2: 오행 차트 컴포넌트 구현**

`saju-app/src/components/FiveElementChart.tsx`:

```tsx
/**
 * Role: 오행(목/화/토/금/수) 비율 시각화 바 차트
 * Key Features: 막대 그래프, 오행별 색상, 비율 표시
 * Dependencies: @/types
 */
import type { FiveElements } from "@/types";

const ELEMENTS = [
  { key: "wood" as const, label: "목(木)", color: "bg-wood" },
  { key: "fire" as const, label: "화(火)", color: "bg-fire" },
  { key: "earth" as const, label: "토(土)", color: "bg-earth" },
  { key: "metal" as const, label: "금(金)", color: "bg-gray-300" },
  { key: "water" as const, label: "수(水)", color: "bg-water" },
];

export default function FiveElementChart({
  elements,
}: {
  elements: FiveElements;
}) {
  const total = Object.values(elements).reduce((sum, v) => sum + v, 0);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700">오행 비율</h3>
      {ELEMENTS.map(({ key, label, color }) => {
        const value = elements[key];
        const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
        return (
          <div key={key} className="flex items-center gap-3">
            <span className="w-14 text-sm font-medium text-gray-600">
              {label}
            </span>
            <div className="flex-1 overflow-hidden rounded-full bg-gray-100 h-6">
              <div
                className={`${color} h-full rounded-full transition-all duration-500`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="w-10 text-right text-sm text-gray-500">
              {percentage}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 3: 사주팔자 표시 컴포넌트 구현**

`saju-app/src/components/FourPillarsDisplay.tsx`:

```tsx
/**
 * Role: 사주팔자 (년주/월주/일주/시주) 한자 표시
 * Key Features: 4개 기둥을 카드 형태로 표시, 천간/지지 구분
 * Dependencies: @/types
 */
import type { FourPillars } from "@/types";

const PILLAR_LABELS = [
  { key: "year" as const, label: "년주" },
  { key: "month" as const, label: "월주" },
  { key: "day" as const, label: "일주" },
  { key: "hour" as const, label: "시주" },
];

export default function FourPillarsDisplay({
  pillars,
}: {
  pillars: FourPillars;
}) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {PILLAR_LABELS.map(({ key, label }) => {
        const value = pillars[key];
        // 간지는 2글자: 천간(첫 글자) + 지지(둘째 글자)
        const cheongan = value && value !== "모름" ? value[0] : "?";
        const jiji = value && value !== "모름" && value.length > 1 ? value[1] : "?";

        return (
          <div
            key={key}
            className="flex flex-col items-center rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <span className="text-xs text-gray-500">{label}</span>
            <span className="mt-2 text-2xl font-bold text-primary-700">
              {cheongan}
            </span>
            <span className="mt-1 text-2xl font-bold text-primary-500">
              {jiji}
            </span>
            <span className="mt-2 text-xs text-gray-400">{value}</span>
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: 커밋**

```bash
git add .
git commit -m "Add saju API route and display components — 사주 분석 API, 오행 차트, 사주팔자 표시"
```

---

## Task 10: 사주 분석 결과 페이지

**Files:**
- Create: `saju-app/src/app/saju/result/page.tsx`
- Create: `saju-app/src/components/StreamingResult.tsx`

- [ ] **Step 1: 스트리밍 결과 표시 컴포넌트**

`saju-app/src/components/StreamingResult.tsx`:

```tsx
/**
 * Role: AI 스트리밍 응답을 실시간으로 표시
 * Key Features: 타이핑 효과, 로딩 인디케이터
 * Dependencies: 없음
 */
export default function StreamingResult({
  content,
  isLoading,
}: {
  content: string;
  isLoading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      {isLoading && !content && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="h-2 w-2 animate-pulse rounded-full bg-primary-500" />
          AI가 분석 중입니다...
        </div>
      )}
      {content && (
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
          {content}
          {isLoading && (
            <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-primary-500" />
          )}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 사주 분석 결과 페이지 구현**

`saju-app/src/app/saju/result/page.tsx`:

```tsx
/**
 * Role: 사주 분석 결과 표시 + 부동산/인테리어 분기 버튼
 * Key Features: AI 스트리밍 응답 파싱, 오행 차트, 사주팔자 표시
 * Dependencies: ai/react, @/components/*, @/types
 */
"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCompletion } from "ai/react";
import Link from "next/link";
import FiveElementChart from "@/components/FiveElementChart";
import FourPillarsDisplay from "@/components/FourPillarsDisplay";
import type { SajuAnalysis } from "@/types";

function SajuResultContent() {
  const searchParams = useSearchParams();
  const [analysis, setAnalysis] = useState<SajuAnalysis | null>(null);

  const { complete, completion, isLoading } = useCompletion({
    api: "/api/saju",
  });

  useEffect(() => {
    const birthDate = searchParams.get("birthDate");
    const birthTime = searchParams.get("birthTime");
    const isLunar = searchParams.get("isLunar") === "true";
    const gender = searchParams.get("gender");

    if (birthDate && birthTime && gender) {
      complete("", {
        body: { birthDate, birthTime, isLunar, gender },
      });
    }
  }, [searchParams, complete]);

  // 스트리밍 완료 후 JSON 파싱 시도
  useEffect(() => {
    if (!isLoading && completion) {
      try {
        // JSON 블록 추출 (```json ... ``` 또는 순수 JSON)
        const jsonMatch = completion.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as SajuAnalysis;
          setAnalysis(parsed);
        }
      } catch {
        // 파싱 실패 시 무시 — 스트리밍 중일 수 있음
      }
    }
  }, [isLoading, completion]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">사주 분석 결과</h2>
        <p className="mt-1 text-sm text-gray-600">
          {searchParams.get("birthDate")} ({searchParams.get("isLunar") === "true" ? "음력" : "양력"}) · {searchParams.get("birthTime")} · {searchParams.get("gender")}성
        </p>
      </div>

      {/* 로딩 상태 */}
      {isLoading && !analysis && (
        <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="h-3 w-3 animate-pulse rounded-full bg-primary-500" />
          <span className="text-sm text-gray-600">AI가 사주를 분석하고 있습니다...</span>
        </div>
      )}

      {/* 분석 결과 */}
      {analysis && (
        <>
          {/* 사주팔자 */}
          <section>
            <h3 className="mb-3 text-lg font-semibold text-gray-800">사주팔자</h3>
            <FourPillarsDisplay pillars={analysis.fourPillars} />
          </section>

          {/* 오행 비율 */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <FiveElementChart elements={analysis.fiveElements} />
          </section>

          {/* 용신 & 대운 */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
            <div>
              <span className="text-xs font-medium text-gray-500">용신 (필요한 기운)</span>
              <p className="mt-1 text-lg font-semibold text-primary-700">{analysis.yongsin}</p>
            </div>
            <div>
              <span className="text-xs font-medium text-gray-500">현재 대운/세운</span>
              <p className="mt-1 text-sm text-gray-700">{analysis.currentLuck}</p>
            </div>
            <div>
              <span className="text-xs font-medium text-gray-500">종합 해석</span>
              <p className="mt-1 text-sm leading-relaxed text-gray-700">{analysis.summary}</p>
            </div>
          </section>

          {/* 유리한 방위/색상 */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <span className="text-xs font-medium text-gray-500">유리한 방위</span>
                <p className="mt-1 text-lg font-semibold text-green-600">{analysis.favorableDirection}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-gray-500">불리한 방위</span>
                <p className="mt-1 text-lg font-semibold text-red-500">{analysis.avoidDirection}</p>
              </div>
            </div>
            <div className="mt-4">
              <span className="text-xs font-medium text-gray-500">추천 색상</span>
              <div className="mt-2 flex gap-2">
                {analysis.favorableColors.map((color) => (
                  <span
                    key={color}
                    className="rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700"
                  >
                    {color}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 분기 버튼 */}
          <section className="grid gap-4 sm:grid-cols-2">
            <Link
              href={`/property?birthDate=${searchParams.get("birthDate")}&birthTime=${searchParams.get("birthTime")}&isLunar=${searchParams.get("isLunar")}&gender=${searchParams.get("gender")}`}
              className="flex flex-col items-center rounded-2xl border-2 border-primary-200 bg-primary-50 p-6 text-center hover:border-primary-400 transition-colors"
            >
              <span className="text-3xl">🏠</span>
              <span className="mt-2 text-lg font-semibold text-primary-700">부동산 궁합 보기</span>
              <span className="mt-1 text-sm text-primary-600">주소를 입력하고 집과의 궁합을 확인하세요</span>
            </Link>
            <Link
              href={`/interior?birthDate=${searchParams.get("birthDate")}&birthTime=${searchParams.get("birthTime")}&isLunar=${searchParams.get("isLunar")}&gender=${searchParams.get("gender")}`}
              className="flex flex-col items-center rounded-2xl border-2 border-purple-200 bg-purple-50 p-6 text-center hover:border-purple-400 transition-colors"
            >
              <span className="text-3xl">🪴</span>
              <span className="mt-2 text-lg font-semibold text-purple-700">인테리어 추천 받기</span>
              <span className="mt-1 text-sm text-purple-600">도면을 올리고 풍수 인테리어를 추천받으세요</span>
            </Link>
          </section>
        </>
      )}
    </div>
  );
}

export default function SajuResultPage() {
  return (
    <Suspense fallback={<div className="text-center text-gray-500">로딩 중...</div>}>
      <SajuResultContent />
    </Suspense>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add .
git commit -m "Add saju result page with streaming — 사주 분석 결과 페이지 (스트리밍)"
```

---

## Task 11: 주소 검색 + 카카오맵 컴포넌트

**Files:**
- Create: `saju-app/src/components/AddressSearch.tsx`
- Create: `saju-app/src/components/KakaoMap.tsx`

- [ ] **Step 1: 다음 주소 검색 컴포넌트**

`saju-app/src/components/AddressSearch.tsx`:

```tsx
/**
 * Role: 다음 주소 API를 이용한 도로명 주소 검색
 * Key Features: 주소 검색 팝업, 선택된 주소 + 좌표 반환
 * Dependencies: 다음 주소 API (스크립트)
 */
"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    daum: {
      Postcode: new (config: {
        oncomplete: (data: { roadAddress: string; jibunAddress: string }) => void;
      }) => { open: () => void };
    };
  }
}

export default function AddressSearch({
  onSelect,
}: {
  onSelect: (address: string) => void;
}) {
  useEffect(() => {
    // 다음 주소 API 스크립트 로드
    const script = document.createElement("script");
    script.src = "//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
    script.async = true;
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const handleSearch = () => {
    new window.daum.Postcode({
      oncomplete: (data) => {
        onSelect(data.roadAddress || data.jibunAddress);
      },
    }).open();
  };

  return (
    <button
      type="button"
      onClick={handleSearch}
      className="w-full rounded-xl border-2 border-dashed border-gray-300 px-4 py-4 text-sm text-gray-600 hover:border-primary-400 hover:text-primary-600 transition-colors"
    >
      클릭하여 주소 검색
    </button>
  );
}
```

- [ ] **Step 2: 카카오맵 컴포넌트**

`saju-app/src/components/KakaoMap.tsx`:

```tsx
/**
 * Role: 카카오맵 표시 및 주변 환경 시각화
 * Key Features: 주소 기반 좌표 변환, 지도 표시, 주변 시설 마커
 * Dependencies: 카카오맵 API
 */
"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    kakao: {
      maps: {
        load: (callback: () => void) => void;
        Map: new (container: HTMLElement, options: { center: unknown; level: number }) => {
          setCenter: (coords: unknown) => void;
        };
        LatLng: new (lat: number, lng: number) => unknown;
        Marker: new (config: { map: unknown; position: unknown }) => unknown;
        services: {
          Geocoder: new () => {
            addressSearch: (
              address: string,
              callback: (result: { x: string; y: string }[], status: string) => void
            ) => void;
          };
          Status: { OK: string };
        };
      };
    };
  }
}

export default function KakaoMap({
  address,
  onCoordsFound,
}: {
  address: string;
  onCoordsFound?: (lat: number, lng: number) => void;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_API_KEY}&autoload=false&libraries=services`;
    script.async = true;
    script.onload = () => {
      window.kakao.maps.load(() => setLoaded(true));
    };
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (!loaded || !mapRef.current || !address) return;

    const geocoder = new window.kakao.maps.services.Geocoder();

    geocoder.addressSearch(address, (result, status) => {
      if (status === window.kakao.maps.services.Status.OK) {
        const lat = parseFloat(result[0].y);
        const lng = parseFloat(result[0].x);
        const coords = new window.kakao.maps.LatLng(lat, lng);

        const map = new window.kakao.maps.Map(mapRef.current!, {
          center: coords,
          level: 4,
        });

        new window.kakao.maps.Marker({ map, position: coords });

        onCoordsFound?.(lat, lng);
      }
    });
  }, [loaded, address, onCoordsFound]);

  return (
    <div
      ref={mapRef}
      className="h-64 w-full rounded-xl border border-gray-200 bg-gray-100"
    />
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add .
git commit -m "Add AddressSearch and KakaoMap components — 주소 검색 + 카카오맵"
```

---

## Task 12: 부동산 궁합 API + 페이지

**Files:**
- Create: `saju-app/src/app/api/property/route.ts`
- Create: `saju-app/src/app/property/page.tsx`

- [ ] **Step 1: 부동산 궁합 API 라우트**

`saju-app/src/app/api/property/route.ts`:

```typescript
/**
 * Role: 부동산 궁합 AI API 엔드포인트
 * Key Features: 사주 데이터 + 주변 환경 기반 풍수 분석
 * Dependencies: ai, @ai-sdk/openai, @/lib/prompts
 */
import { streamText } from "ai";
import { getPropertySystemPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const { sajuSummary, address, lat, lng } = await request.json();

  const userMessage = `## 사용자 사주 정보
${sajuSummary}

## 부동산 정보
주소: ${address}
위도: ${lat}, 경도: ${lng}

위 정보를 기반으로 이 부동산과 사용자 사주의 궁합을 분석해주세요.
주변 지형과 방위를 고려하여 풍수 분석을 진행하세요.`;

  const result = streamText({
    model: "openai/gpt-5.4",
    system: getPropertySystemPrompt(),
    messages: [{ role: "user", content: userMessage }],
  });

  return result.toTextStreamResponse();
}
```

- [ ] **Step 2: 부동산 궁합 페이지 구현**

`saju-app/src/app/property/page.tsx`:

```tsx
/**
 * Role: 부동산 궁합 페이지 — 주소 입력, 지도 표시, AI 궁합 분석
 * Key Features: 주소 검색, 카카오맵, 스트리밍 궁합 결과
 * Dependencies: @/components/*, ai/react
 */
"use client";

import { useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCompletion } from "ai/react";
import AddressSearch from "@/components/AddressSearch";
import KakaoMap from "@/components/KakaoMap";
import type { PropertyResult } from "@/types";

function PropertyContent() {
  const searchParams = useSearchParams();
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [result, setResult] = useState<PropertyResult | null>(null);

  const { complete, completion, isLoading } = useCompletion({
    api: "/api/property",
  });

  const handleCoordsFound = useCallback((lat: number, lng: number) => {
    setCoords({ lat, lng });
  }, []);

  const handleAnalyze = async () => {
    if (!address || !coords) return;

    const sajuSummary = `생년월일: ${searchParams.get("birthDate")} (${searchParams.get("isLunar") === "true" ? "음력" : "양력"})
태어난 시간: ${searchParams.get("birthTime")}
성별: ${searchParams.get("gender")}`;

    const response = await complete("", {
      body: {
        sajuSummary,
        address,
        lat: coords.lat,
        lng: coords.lng,
      },
    });

    // JSON 파싱
    if (response) {
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          setResult(JSON.parse(jsonMatch[0]) as PropertyResult);
        }
      } catch {
        // 파싱 실패
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">부동산 궁합</h2>
        <p className="mt-1 text-sm text-gray-600">
          주소를 입력하면 사주와 집의 풍수 궁합을 분석합니다
        </p>
      </div>

      {/* 주소 검색 */}
      <section className="space-y-3">
        <AddressSearch onSelect={setAddress} />
        {address && (
          <p className="rounded-xl bg-white border border-gray-200 px-4 py-3 text-sm text-gray-800">
            📍 {address}
          </p>
        )}
      </section>

      {/* 카카오맵 */}
      {address && (
        <section>
          <KakaoMap address={address} onCoordsFound={handleCoordsFound} />
        </section>
      )}

      {/* 분석 버튼 */}
      {address && coords && !result && (
        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="w-full rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          {isLoading ? "AI가 분석 중..." : "궁합 분석하기"}
        </button>
      )}

      {/* 로딩 */}
      {isLoading && !result && (
        <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="h-3 w-3 animate-pulse rounded-full bg-primary-500" />
          <span className="text-sm text-gray-600">풍수 궁합을 분석하고 있습니다...</span>
        </div>
      )}

      {/* 결과 */}
      {result && (
        <div className="space-y-4">
          {/* 점수 */}
          <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <span className="text-sm text-gray-500">궁합 점수</span>
            <span className="mt-2 text-5xl font-bold text-primary-600">
              {result.score}
            </span>
            <span className="text-lg text-gray-400">/ 100</span>
            <span className="mt-2 text-sm text-gray-600">
              집 방향: {result.direction}
            </span>
          </div>

          {/* 주변 환경 분석 */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-700">주변 환경 풍수 분석</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {result.surroundingAnalysis}
            </p>
          </div>

          {/* 장점 / 주의점 */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
              <h3 className="text-sm font-semibold text-green-800">장점</h3>
              <ul className="mt-2 space-y-1">
                {result.strengths.map((s, i) => (
                  <li key={i} className="text-sm text-green-700">✓ {s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <h3 className="text-sm font-semibold text-amber-800">주의점</h3>
              <ul className="mt-2 space-y-1">
                {result.cautions.map((c, i) => (
                  <li key={i} className="text-sm text-amber-700">⚠ {c}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 보완 방법 */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-700">보완 방법</h3>
            <ul className="mt-2 space-y-1">
              {result.remedies.map((r, i) => (
                <li key={i} className="text-sm text-gray-600">💡 {r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PropertyPage() {
  return (
    <Suspense fallback={<div className="text-center text-gray-500">로딩 중...</div>}>
      <PropertyContent />
    </Suspense>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add .
git commit -m "Add property compatibility page — 부동산 궁합 (주소 + 지도 + AI 분석)"
```

---

## Task 13: 도면 업로드 컴포넌트 + 이미지 업로드 API

**Files:**
- Create: `saju-app/src/components/FloorPlanUploader.tsx`
- Create: `saju-app/src/app/api/upload/route.ts`

- [ ] **Step 1: 이미지 업로드 API (Supabase Storage)**

`saju-app/src/app/api/upload/route.ts`:

```typescript
/**
 * Role: 도면 이미지 업로드 → Supabase Storage 저장
 * Key Features: 파일 업로드, 공개 URL 반환
 * Dependencies: @/lib/supabase
 */
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json(
      { error: "파일이 없습니다" },
      { status: 400 }
    );
  }

  // 고유 파일명 생성
  const fileName = `floor-plans/${Date.now()}-${file.name}`;

  const { data, error } = await supabase.storage
    .from("uploads")
    .upload(fileName, file, {
      contentType: file.type,
    });

  if (error) {
    return NextResponse.json(
      { error: "업로드 실패: " + error.message },
      { status: 500 }
    );
  }

  // 공개 URL 반환
  const { data: urlData } = supabase.storage
    .from("uploads")
    .getPublicUrl(data.path);

  return NextResponse.json({ url: urlData.publicUrl });
}
```

- [ ] **Step 2: 도면 업로드 컴포넌트 (드래그앤드롭)**

`saju-app/src/components/FloorPlanUploader.tsx`:

```tsx
/**
 * Role: 도면 이미지 업로드 (드래그앤드롭 + 클릭)
 * Key Features: 드래그앤드롭, 미리보기, Supabase 업로드
 * Dependencies: @/app/api/upload
 */
"use client";

import { useState, useRef, useCallback } from "react";

export default function FloorPlanUploader({
  onUpload,
}: {
  onUpload: (url: string, file: File) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      // 미리보기
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);

      // 업로드
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.url) {
          onUpload(data.url, file);
        }
      } catch (err) {
        console.error("업로드 실패:", err);
      } finally {
        setIsUploading(false);
      }
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
        isDragging
          ? "border-primary-500 bg-primary-50"
          : "border-gray-300 hover:border-primary-400"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {preview ? (
        <div className="space-y-3">
          <img
            src={preview}
            alt="도면 미리보기"
            className="mx-auto max-h-64 rounded-xl"
          />
          {isUploading && (
            <p className="text-sm text-primary-600">업로드 중...</p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-4xl">📐</div>
          <p className="text-sm font-medium text-gray-600">
            도면 이미지를 드래그하거나 클릭하여 업로드
          </p>
          <p className="text-xs text-gray-400">PNG, JPG, WEBP 지원</p>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add .
git commit -m "Add floor plan uploader and upload API — 도면 이미지 업로드 (드래그앤드롭 + Supabase)"
```

---

## Task 14: 인테리어 추천 API + 페이지

**Files:**
- Create: `saju-app/src/app/api/interior/route.ts`
- Create: `saju-app/src/app/interior/page.tsx`

- [ ] **Step 1: 인테리어 추천 API (Vision)**

`saju-app/src/app/api/interior/route.ts`:

```typescript
/**
 * Role: 인테리어 추천 AI API — GPT-4o Vision으로 도면 분석
 * Key Features: 이미지 + 사주 데이터 기반 인테리어 추천, 스트리밍
 * Dependencies: ai, @ai-sdk/openai, @/lib/prompts
 */
import { streamText } from "ai";
import { getInteriorSystemPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const { sajuSummary, floorPlanUrl } = await request.json();

  const result = streamText({
    model: "openai/gpt-5.4",
    system: getInteriorSystemPrompt(),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `## 사용자 사주 정보
${sajuSummary}

위 사주 정보와 아래 도면 이미지를 분석하여 방별 인테리어를 추천해주세요.`,
          },
          {
            type: "image",
            image: floorPlanUrl,
          },
        ],
      },
    ],
  });

  return result.toTextStreamResponse();
}
```

- [ ] **Step 2: 인테리어 추천 페이지 구현**

`saju-app/src/app/interior/page.tsx`:

```tsx
/**
 * Role: 인테리어 추천 페이지 — 도면 업로드 + AI 추천 결과
 * Key Features: 도면 업로드, Vision AI 분석, 방별 추천 카드
 * Dependencies: @/components/FloorPlanUploader, ai/react, @/types
 */
"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCompletion } from "ai/react";
import FloorPlanUploader from "@/components/FloorPlanUploader";
import type { InteriorResult } from "@/types";

function InteriorContent() {
  const searchParams = useSearchParams();
  const [floorPlanUrl, setFloorPlanUrl] = useState("");
  const [result, setResult] = useState<InteriorResult | null>(null);

  const { complete, isLoading } = useCompletion({
    api: "/api/interior",
  });

  const handleUpload = (url: string) => {
    setFloorPlanUrl(url);
  };

  const handleAnalyze = async () => {
    if (!floorPlanUrl) return;

    const sajuSummary = `생년월일: ${searchParams.get("birthDate")} (${searchParams.get("isLunar") === "true" ? "음력" : "양력"})
태어난 시간: ${searchParams.get("birthTime")}
성별: ${searchParams.get("gender")}`;

    const response = await complete("", {
      body: { sajuSummary, floorPlanUrl },
    });

    if (response) {
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          setResult(JSON.parse(jsonMatch[0]) as InteriorResult);
        }
      } catch {
        // 파싱 실패
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">인테리어 추천</h2>
        <p className="mt-1 text-sm text-gray-600">
          도면을 업로드하면 사주에 맞는 인테리어를 추천합니다
        </p>
      </div>

      {/* 도면 업로드 */}
      <FloorPlanUploader onUpload={handleUpload} />

      {/* 분석 버튼 */}
      {floorPlanUrl && !result && (
        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="w-full rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 disabled:opacity-50 transition-colors"
        >
          {isLoading ? "AI가 도면을 분석 중..." : "인테리어 추천 받기"}
        </button>
      )}

      {/* 로딩 */}
      {isLoading && !result && (
        <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="h-3 w-3 animate-pulse rounded-full bg-purple-500" />
          <span className="text-sm text-gray-600">
            도면을 분석하고 풍수 인테리어를 추천하고 있습니다...
          </span>
        </div>
      )}

      {/* 결과 */}
      {result && (
        <div className="space-y-4">
          {/* 방별 추천 카드 */}
          {result.rooms.map((room, i) => (
            <div
              key={i}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-700">
                  {room.name}
                </span>
                <span className="text-sm text-gray-500">→ {room.recommendedUse}</span>
              </div>

              {/* 가구 배치 */}
              <div>
                <span className="text-xs font-medium text-gray-500">가구 배치</span>
                <p className="mt-1 text-sm text-gray-700">{room.furniture}</p>
              </div>

              {/* 추천 색상 */}
              <div>
                <span className="text-xs font-medium text-gray-500">추천 색상</span>
                <div className="mt-1 flex gap-2">
                  {room.colors.map((color) => (
                    <span
                      key={color}
                      className="rounded-full bg-purple-50 px-3 py-1 text-xs text-purple-700"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>

              {/* 식물 */}
              <div>
                <span className="text-xs font-medium text-gray-500">추천 식물</span>
                <p className="mt-1 text-sm text-gray-700">🌿 {room.plants}</p>
              </div>

              {/* 소품 */}
              <div>
                <span className="text-xs font-medium text-gray-500">추천 소품</span>
                <div className="mt-1 flex flex-wrap gap-2">
                  {room.decor.map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* 주의 */}
              <div className="rounded-lg bg-amber-50 px-4 py-2">
                <span className="text-xs font-medium text-amber-700">⚠ 피해야 할 것</span>
                <p className="mt-1 text-sm text-amber-600">{room.avoid}</p>
              </div>
            </div>
          ))}

          {/* 전체 팁 */}
          <div className="rounded-2xl border border-purple-200 bg-purple-50 p-6">
            <h3 className="text-sm font-semibold text-purple-800">전체 풍수 인테리어 팁</h3>
            <p className="mt-2 text-sm leading-relaxed text-purple-700">
              {result.generalTips}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InteriorPage() {
  return (
    <Suspense fallback={<div className="text-center text-gray-500">로딩 중...</div>}>
      <InteriorContent />
    </Suspense>
  );
}
```

- [ ] **Step 3: 커밋**

```bash
git add .
git commit -m "Add interior recommendation page — 인테리어 추천 (도면 Vision AI + 풍수)"
```

---

## Task 15: 마이페이지 (회원 전용)

**Files:**
- Create: `saju-app/src/app/mypage/page.tsx`

- [ ] **Step 1: 마이페이지 구현**

`saju-app/src/app/mypage/page.tsx`:

```tsx
/**
 * Role: 마이페이지 — 이전 분석 결과 조회 (회원 전용)
 * Key Features: 사주/부동산/인테리어 이전 결과 목록 및 조회
 * Dependencies: next-auth/react, @/lib/supabase, @/types
 */
"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { SajuProfileRow, PropertyResultRow, InteriorResultRow } from "@/types";

export default function MyPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sajuProfiles, setSajuProfiles] = useState<SajuProfileRow[]>([]);
  const [propertyResults, setPropertyResults] = useState<PropertyResultRow[]>([]);
  const [interiorResults, setInteriorResults] = useState<InteriorResultRow[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (!session?.user) return;

    const userId = (session.user as { id?: string }).id;
    if (!userId) return;

    // 사주 프로필 조회
    supabase
      .from("saju_profiles")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setSajuProfiles(data);
      });

    // 부동산 궁합 결과 조회
    supabase
      .from("property_results")
      .select("*, saju_profiles!inner(user_id)")
      .eq("saju_profiles.user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setPropertyResults(data as PropertyResultRow[]);
      });

    // 인테리어 결과 조회
    supabase
      .from("interior_results")
      .select("*, saju_profiles!inner(user_id)")
      .eq("saju_profiles.user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setInteriorResults(data as InteriorResultRow[]);
      });
  }, [session]);

  if (status === "loading") {
    return <div className="text-center text-gray-500">로딩 중...</div>;
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">마이페이지</h2>

      {/* 사주 분석 이력 */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800">사주 분석 이력</h3>
        {sajuProfiles.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">아직 분석 이력이 없습니다</p>
        ) : (
          <div className="mt-3 space-y-2">
            {sajuProfiles.map((profile) => (
              <div
                key={profile.id}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"
              >
                <span className="font-medium text-gray-800">
                  {profile.birth_date}
                </span>
                <span className="ml-2 text-gray-500">
                  ({profile.is_lunar ? "음력" : "양력"}) · {profile.birth_time} · {profile.gender}성
                </span>
                <span className="ml-2 text-xs text-gray-400">
                  {new Date(profile.created_at).toLocaleDateString("ko-KR")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 부동산 궁합 이력 */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800">부동산 궁합 이력</h3>
        {propertyResults.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">아직 분석 이력이 없습니다</p>
        ) : (
          <div className="mt-3 space-y-2">
            {propertyResults.map((result) => (
              <div
                key={result.id}
                className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3"
              >
                <span className="text-sm text-gray-800">{result.address}</span>
                <span className="rounded-full bg-primary-100 px-3 py-1 text-sm font-semibold text-primary-700">
                  {result.score}점
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 인테리어 추천 이력 */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800">인테리어 추천 이력</h3>
        {interiorResults.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">아직 추천 이력이 없습니다</p>
        ) : (
          <div className="mt-3 space-y-2">
            {interiorResults.map((result) => (
              <div
                key={result.id}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800"
              >
                인테리어 추천 · {new Date(result.created_at).toLocaleDateString("ko-KR")}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
```

- [ ] **Step 2: 커밋**

```bash
git add .
git commit -m "Add mypage — 마이페이지 (이전 분석 결과 조회)"
```

---

## Task 16: Supabase 테이블 생성 SQL

**Files:**
- Create: `saju-app/supabase/schema.sql`

- [ ] **Step 1: SQL 스키마 파일 작성**

`saju-app/supabase/schema.sql`:

```sql
-- 사주 앱 Supabase 테이블 스키마
-- Supabase 대시보드 > SQL Editor에서 실행

-- 1. users 테이블
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  provider text not null default 'google',
  created_at timestamp with time zone default now()
);

-- 2. saju_profiles 테이블
create table if not exists saju_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  session_id text,
  birth_date date not null,
  birth_time text not null,
  is_lunar boolean not null default false,
  gender text not null,
  analysis jsonb,
  created_at timestamp with time zone default now()
);

-- 3. property_results 테이블
create table if not exists property_results (
  id uuid primary key default gen_random_uuid(),
  saju_id uuid references saju_profiles(id) on delete cascade not null,
  address text not null,
  lat double precision,
  lng double precision,
  surroundings jsonb,
  analysis jsonb,
  score integer,
  created_at timestamp with time zone default now()
);

-- 4. interior_results 테이블
create table if not exists interior_results (
  id uuid primary key default gen_random_uuid(),
  saju_id uuid references saju_profiles(id) on delete cascade not null,
  floor_plan_url text,
  analysis jsonb,
  created_at timestamp with time zone default now()
);

-- 5. Storage 버킷 (도면 이미지용)
-- Supabase 대시보드 > Storage에서 "uploads" 버킷을 public으로 생성

-- 6. RLS (Row Level Security) 정책
alter table users enable row level security;
alter table saju_profiles enable row level security;
alter table property_results enable row level security;
alter table interior_results enable row level security;

-- 인증된 사용자는 자신의 데이터만 조회/생성 가능
create policy "Users can read own data" on users
  for select using (auth.uid() = id);

create policy "Users can insert own saju" on saju_profiles
  for insert with check (auth.uid() = user_id or user_id is null);

create policy "Users can read own saju" on saju_profiles
  for select using (auth.uid() = user_id or user_id is null);

create policy "Users can insert property results" on property_results
  for insert with check (true);

create policy "Users can read own property results" on property_results
  for select using (true);

create policy "Users can insert interior results" on interior_results
  for insert with check (true);

create policy "Users can read own interior results" on interior_results
  for select using (true);
```

- [ ] **Step 2: 커밋**

```bash
git add .
git commit -m "Add Supabase schema SQL — 테이블 및 RLS 정책"
```

---

## Task 17: 결과 저장 로직 추가

**Files:**
- Modify: `saju-app/src/app/saju/result/page.tsx`
- Modify: `saju-app/src/app/property/page.tsx`
- Modify: `saju-app/src/app/interior/page.tsx`

- [ ] **Step 1: 사주 결과 저장 로직 추가**

`saju-app/src/app/saju/result/page.tsx`에 분석 완료 후 Supabase 저장 추가. `SajuResultContent` 컴포넌트 내부에 추가:

```tsx
// 기존 import에 추가
import { useSession } from "next-auth/react";
import { supabase } from "@/lib/supabase";

// SajuResultContent 내부에 추가
const { data: session } = useSession();
const [sajuId, setSajuId] = useState<string | null>(null);

// analysis가 설정된 후 저장 (기존 useEffect 뒤에 추가)
useEffect(() => {
  if (!analysis || sajuId) return;

  const saveSaju = async () => {
    const { data, error } = await supabase
      .from("saju_profiles")
      .insert({
        user_id: (session?.user as { id?: string })?.id || null,
        session_id: crypto.randomUUID(),
        birth_date: searchParams.get("birthDate"),
        birth_time: searchParams.get("birthTime"),
        is_lunar: searchParams.get("isLunar") === "true",
        gender: searchParams.get("gender"),
        analysis,
      })
      .select("id")
      .single();

    if (!error && data) {
      setSajuId(data.id);
    }
  };

  saveSaju();
}, [analysis, sajuId, session, searchParams]);

// 분기 버튼의 Link href에 sajuId 파라미터 추가
// href={`/property?sajuId=${sajuId}&birthDate=...`}
// href={`/interior?sajuId=${sajuId}&birthDate=...`}
```

- [ ] **Step 2: 부동산 결과 저장 로직 추가**

`saju-app/src/app/property/page.tsx`의 `handleAnalyze` 함수 내, result 파싱 후:

```tsx
// result 파싱 성공 후 저장
if (jsonMatch) {
  const parsed = JSON.parse(jsonMatch[0]) as PropertyResult;
  setResult(parsed);

  const sajuId = searchParams.get("sajuId");
  if (sajuId) {
    await supabase.from("property_results").insert({
      saju_id: sajuId,
      address,
      lat: coords.lat,
      lng: coords.lng,
      analysis: parsed,
      score: parsed.score,
    });
  }
}
```

- [ ] **Step 3: 인테리어 결과 저장 로직 추가**

`saju-app/src/app/interior/page.tsx`의 `handleAnalyze` 함수 내, result 파싱 후:

```tsx
// result 파싱 성공 후 저장
if (jsonMatch) {
  const parsed = JSON.parse(jsonMatch[0]) as InteriorResult;
  setResult(parsed);

  const sajuId = searchParams.get("sajuId");
  if (sajuId) {
    await supabase.from("interior_results").insert({
      saju_id: sajuId,
      floor_plan_url: floorPlanUrl,
      analysis: parsed,
    });
  }
}
```

- [ ] **Step 4: 커밋**

```bash
git add .
git commit -m "Add result saving to Supabase — 분석 결과 DB 저장"
```

---

## Task 18: 통합 테스트 + 최종 점검

**Files:**
- Modify: `saju-app/package.json`

- [ ] **Step 1: 전체 테스트 실행**

```bash
cd saju-app && npx vitest run
```

Expected: 모든 테스트 통과

- [ ] **Step 2: 빌드 확인**

```bash
cd saju-app && npm run build
```

Expected: 빌드 성공, 에러 없음

- [ ] **Step 3: 개발 서버에서 전체 흐름 수동 테스트**

```bash
cd saju-app && npm run dev
```

수동 확인 체크리스트:
- [ ] 랜딩 페이지 렌더링 확인
- [ ] 비회원으로 시작 → 사주 입력 가능
- [ ] 사주 입력 후 결과 페이지에서 AI 분석 스트리밍
- [ ] 부동산 궁합 페이지에서 주소 검색 동작
- [ ] 인테리어 페이지에서 이미지 업로드 동작
- [ ] 구글 로그인 동작 (API 키 설정된 경우)

- [ ] **Step 4: 최종 커밋**

```bash
git add .
git commit -m "Final integration check — 통합 테스트 및 빌드 확인"
```
