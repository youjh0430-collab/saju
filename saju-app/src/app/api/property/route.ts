/**
 * Role: 부동산 궁합 AI API 엔드포인트
 * Key Features: 사주 데이터 + 주변 환경 기반 풍수 분석
 * Dependencies: ai, @ai-sdk/google, @/lib/prompts
 */
import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { getPropertySystemPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const { sajuSummary, address, lat, lng } = await request.json();

  const userMessage = `## 사용자 사주 정보
${sajuSummary}

## 부동산 정보
주소: ${address}
위도: ${lat}, 경도: ${lng}

위 정보를 기반으로 이 부동산과 사용자 사주의 궁합을 분석해주세요.
주변 지형과 방위를 고려하여 풍수 분석을 진행하세요.`;

  const result = streamText({
    model: google("gemini-2.0-flash"),
    system: getPropertySystemPrompt(),
    messages: [{ role: "user", content: userMessage }],
  });

  return result.toTextStreamResponse();
}
