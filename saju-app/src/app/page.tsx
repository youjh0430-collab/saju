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
          <span className="text-primary-600">복덕방</span>
          <br />
          사주로 찾는 나에게 맞는 집과 인테리어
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
