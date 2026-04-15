/**
 * Role: 인테리어 추천 AI API — Gemini Vision으로 도면 분석
 * Key Features: 이미지 + 사주 데이터 기반 인테리어 추천, 스트리밍
 * Dependencies: ai, @ai-sdk/google, @/lib/prompts
 */
import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { getInteriorSystemPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const { sajuSummary, floorPlanUrl } = await request.json();

  const result = streamText({
    model: google("gemini-2.0-flash"),
    system: getInteriorSystemPrompt(),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `## 사용자 사주 정보
${sajuSummary}

위 사주 정보와 아래 도면 이미지를 분석하여 방별 인테리어를 추천해주세요.`,
          },
          {
            type: "image",
            image: floorPlanUrl,
          },
        ],
      },
    ],
  });

  return result.toTextStreamResponse();
}
