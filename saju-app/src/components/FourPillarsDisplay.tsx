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
