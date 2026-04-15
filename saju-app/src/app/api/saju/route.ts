/**
 * Role: 사주 분석 AI API 엔드포인트
 * Key Features: Google Gemini 호출, Vercel AI SDK 스트리밍 응답
 * Dependencies: ai, @ai-sdk/google, @/lib/prompts
 */
import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { getSajuSystemPrompt } from "@/lib/prompts";

export async function POST(request: Request) {
  const { birthDate, birthTime, isLunar, gender } = await request.json();

  const userMessage = `생년월일: ${birthDate} (${isLunar ? "음력" : "양력"})
태어난 시간: ${birthTime}
성별: ${gender}
현재 연도: ${new Date().getFullYear()}

위 정보를 기반으로 사주팔자를 분석해주세요.`;

  const result = streamText({
    model: google("gemini-2.0-flash"),
    system: getSajuSystemPrompt(),
    messages: [{ role: "user", content: userMessage }],
  });

  return result.toTextStreamResponse();
}
