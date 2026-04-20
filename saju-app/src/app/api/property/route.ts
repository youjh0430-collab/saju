/**
 * Role: 부동산 궁합 AI API 엔드포인트
 * Key Features: 사주 데이터 + 주소 기반 지역 풍수 분석
 * Dependencies: ai, @ai-sdk/google, @/lib/prompts
 */
import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { getPropertySystemPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const { sajuSummary, address } = await request.json();

  const userMessage = `## 사용자 사주 정보
${sajuSummary}

## 부동산 주소
${address}

위 주소의 지역 방위와 지역 특성을 기반으로 사용자 사주와의 궁합을 분석해주세요.
지도나 좌표 정보는 제공되지 않으므로, 주소 텍스트만으로 추정할 수 있는 광역 방위와 지역 성격만 활용하세요.`;

  const result = streamText({
    model: google("gemini-2.0-flash"),
    system: getPropertySystemPrompt(),
    messages: [{ role: "user", content: userMessage }],
  });

  return result.toTextStreamResponse();
}
