/**
 * Role: 부동산 궁합 페이지 — 주소 입력, 지도 표시, AI 궁합 분석
 * Key Features: 주소 검색, 카카오맵, 스트리밍 궁합 결과
 * Dependencies: @/components/*, @ai-sdk/react, supabase
 */
"use client";

import { useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCompletion } from "@ai-sdk/react";
import AddressSearch from "@/components/AddressSearch";
import KakaoMap from "@/components/KakaoMap";
import { supabase } from "@/lib/supabase";
import type { PropertyResult } from "@/types";

function PropertyContent() {
  const searchParams = useSearchParams();
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [result, setResult] = useState<PropertyResult | null>(null);

  const { complete, isLoading } = useCompletion({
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
          const parsed = JSON.parse(jsonMatch[0]) as PropertyResult;
          setResult(parsed);

          // Supabase에 결과 저장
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
            {address}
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
                  <li key={i} className="text-sm text-green-700">{s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <h3 className="text-sm font-semibold text-amber-800">주의점</h3>
              <ul className="mt-2 space-y-1">
                {result.cautions.map((c, i) => (
                  <li key={i} className="text-sm text-amber-700">{c}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 보완 방법 */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-700">보완 방법</h3>
            <ul className="mt-2 space-y-1">
              {result.remedies.map((r, i) => (
                <li key={i} className="text-sm text-gray-600">{r}</li>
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
