/**
 * Role: 사주 분석 결과 표시 + 부동산/인테리어 분기 버튼
 * Key Features: AI 스트리밍 응답 파싱, 오행 차트, 사주팔자 표시
 * Dependencies: @ai-sdk/react, @/components/*, @/types, next-auth, supabase
 */
"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCompletion } from "@ai-sdk/react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import FiveElementChart from "@/components/FiveElementChart";
import FourPillarsDisplay from "@/components/FourPillarsDisplay";
import { supabase } from "@/lib/supabase";
import type { SajuAnalysis } from "@/types";

function SajuResultContent() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const [analysis, setAnalysis] = useState<SajuAnalysis | null>(null);
  const [sajuId, setSajuId] = useState<string | null>(null);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // 분석 완료 후 Supabase에 저장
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
              href={`/property?sajuId=${sajuId}&birthDate=${searchParams.get("birthDate")}&birthTime=${searchParams.get("birthTime")}&isLunar=${searchParams.get("isLunar")}&gender=${searchParams.get("gender")}`}
              className="flex flex-col items-center rounded-2xl border-2 border-primary-200 bg-primary-50 p-6 text-center hover:border-primary-400 transition-colors"
            >
              <span className="text-3xl">🏠</span>
              <span className="mt-2 text-lg font-semibold text-primary-700">부동산 궁합 보기</span>
              <span className="mt-1 text-sm text-primary-600">주소를 입력하고 집과의 궁합을 확인하세요</span>
            </Link>
            <Link
              href={`/interior?sajuId=${sajuId}&birthDate=${searchParams.get("birthDate")}&birthTime=${searchParams.get("birthTime")}&isLunar=${searchParams.get("isLunar")}&gender=${searchParams.get("gender")}`}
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
