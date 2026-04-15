/**
 * Role: AI 스트리밍 응답을 실시간으로 표시
 * Key Features: 타이핑 효과, 로딩 인디케이터
 * Dependencies: 없음
 */
export default function StreamingResult({
  content,
  isLoading,
}: {
  content: string;
  isLoading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      {isLoading && !content && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="h-2 w-2 animate-pulse rounded-full bg-primary-500" />
          AI가 분석 중입니다...
        </div>
      )}
      {content && (
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
          {content}
          {isLoading && (
            <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-primary-500" />
          )}
        </div>
      )}
    </div>
  );
}
