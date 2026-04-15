/**
 * Role: 인테리어 추천 페이지 — 도면 업로드 + AI 추천 결과
 * Key Features: 도면 업로드, Vision AI 분석, 방별 추천 카드
 * Dependencies: @/components/FloorPlanUploader, @ai-sdk/react, @/types, supabase
 */
"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCompletion } from "@ai-sdk/react";
import FloorPlanUploader from "@/components/FloorPlanUploader";
import { supabase } from "@/lib/supabase";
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
          const parsed = JSON.parse(jsonMatch[0]) as InteriorResult;
          setResult(parsed);

          // Supabase에 결과 저장
          const sajuId = searchParams.get("sajuId");
          if (sajuId) {
            await supabase.from("interior_results").insert({
              saju_id: sajuId,
              floor_plan_url: floorPlanUrl,
              analysis: parsed,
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
                <span className="text-sm text-gray-500">{room.recommendedUse}</span>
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
                <p className="mt-1 text-sm text-gray-700">{room.plants}</p>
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
                <span className="text-xs font-medium text-amber-700">피해야 할 것</span>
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
