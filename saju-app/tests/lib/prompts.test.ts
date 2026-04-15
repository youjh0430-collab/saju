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
