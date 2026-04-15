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
