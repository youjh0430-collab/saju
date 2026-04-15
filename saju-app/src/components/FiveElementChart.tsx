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
