/**
 * Role: 앱 전체에서 사용하는 TypeScript 타입 정의
 * Key Features: 사주 입력/분석, 부동산 궁합, 인테리어 추천 타입
 * Dependencies: 없음
 */

/** 시주 (태어난 시간) */
export type BirthTime =
  | "자시" | "축시" | "인시" | "묘시" | "진시" | "사시"
  | "오시" | "미시" | "신시" | "유시" | "술시" | "해시"
  | "모름";

/** 사주 입력 데이터 */
export interface SajuInput {
  birthDate: string;       // YYYY-MM-DD
  birthTime: BirthTime;
  isLunar: boolean;
  gender: "남" | "여";
}

/** 오행 비율 */
export interface FiveElements {
  wood: number;
  fire: number;
  earth: number;
  metal: number;
  water: number;
}

/** 사주팔자 (년주/월주/일주/시주) */
export interface FourPillars {
  year: string;
  month: string;
  day: string;
  hour: string;
}

/** AI 사주 분석 결과 */
export interface SajuAnalysis {
  fourPillars: FourPillars;
  fiveElements: FiveElements;
  yongsin: string;
  currentLuck: string;
  summary: string;
  favorableDirection: string;
  favorableColors: string[];
  avoidDirection: string;
}

/** AI 부동산 궁합 결과 */
export interface PropertyResult {
  score: number;
  direction: string;
  regionAnalysis: string;
  strengths: string[];
  cautions: string[];
  remedies: string[];
}

/** 방별 인테리어 추천 */
export interface RoomRecommendation {
  name: string;
  recommendedUse: string;
  furniture: string;
  colors: string[];
  plants: string;
  decor: string[];
  avoid: string;
}

/** AI 인테리어 추천 결과 */
export interface InteriorResult {
  rooms: RoomRecommendation[];
  generalTips: string;
}

/** Supabase DB: saju_profiles 행 */
export interface SajuProfileRow {
  id: string;
  user_id: string | null;
  session_id: string;
  birth_date: string;
  birth_time: string;
  is_lunar: boolean;
  gender: string;
  analysis: SajuAnalysis | null;
  created_at: string;
}

/** Supabase DB: property_results 행 */
export interface PropertyResultRow {
  id: string;
  saju_id: string;
  address: string;
  lat: number | null;
  lng: number | null;
  surroundings: Record<string, unknown> | null;
  analysis: PropertyResult | null;
  score: number | null;
  created_at: string;
}

/** Supabase DB: interior_results 행 */
export interface InteriorResultRow {
  id: string;
  saju_id: string;
  floor_plan_url: string;
  analysis: InteriorResult | null;
  created_at: string;
}
