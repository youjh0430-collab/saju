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
      direction: "서울 남쪽(강남권)",
      regionAnalysis: "강남권은 화 기운이 강한 번화 도심으로 용신 수(水)와 상극",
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
