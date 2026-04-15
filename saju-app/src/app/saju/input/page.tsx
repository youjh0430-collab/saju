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
