/**
 * Role: Supabase 클라이언트 인스턴스 생성
 * Key Features: 브라우저/서버 환경에서 사용 가능한 클라이언트, lazy 초기화
 * Dependencies: @supabase/supabase-js
 * Notes: 빌드 타임에 환경변수가 없을 수 있으므로 lazy 패턴 사용
 */
import { createClient, SupabaseClient } from "@supabase/supabase-js";

let _supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error("Supabase 환경변수가 설정되지 않았습니다");
    }

    _supabase = createClient(supabaseUrl, supabaseAnonKey);
  }
  return _supabase;
}

// 하위 호환용 — 런타임에만 사용해야 함
export const supabase = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    return (getSupabase() as unknown as Record<string | symbol, unknown>)[prop];
  },
});
