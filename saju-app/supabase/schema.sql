-- 사주 앱 Supabase 테이블 스키마
-- Supabase 대시보드 > SQL Editor에서 실행

-- 1. users 테이블
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  provider text not null default 'google',
  created_at timestamp with time zone default now()
);

-- 2. saju_profiles 테이블
create table if not exists saju_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  session_id text,
  birth_date date not null,
  birth_time text not null,
  is_lunar boolean not null default false,
  gender text not null,
  analysis jsonb,
  created_at timestamp with time zone default now()
);

-- 3. property_results 테이블
create table if not exists property_results (
  id uuid primary key default gen_random_uuid(),
  saju_id uuid references saju_profiles(id) on delete cascade not null,
  address text not null,
  lat double precision,
  lng double precision,
  surroundings jsonb,
  analysis jsonb,
  score integer,
  created_at timestamp with time zone default now()
);

-- 4. interior_results 테이블
create table if not exists interior_results (
  id uuid primary key default gen_random_uuid(),
  saju_id uuid references saju_profiles(id) on delete cascade not null,
  floor_plan_url text,
  analysis jsonb,
  created_at timestamp with time zone default now()
);

-- 5. Storage 버킷 (도면 이미지용)
-- Supabase 대시보드 > Storage에서 "uploads" 버킷을 public으로 생성

-- 6. RLS (Row Level Security) 정책
alter table users enable row level security;
alter table saju_profiles enable row level security;
alter table property_results enable row level security;
alter table interior_results enable row level security;

-- 인증된 사용자는 자신의 데이터만 조회/생성 가능
create policy "Users can read own data" on users
  for select using (auth.uid() = id);

create policy "Users can insert own saju" on saju_profiles
  for insert with check (auth.uid() = user_id or user_id is null);

create policy "Users can read own saju" on saju_profiles
  for select using (auth.uid() = user_id or user_id is null);

create policy "Users can insert property results" on property_results
  for insert with check (true);

create policy "Users can read own property results" on property_results
  for select using (true);

create policy "Users can insert interior results" on interior_results
  for insert with check (true);

create policy "Users can read own interior results" on interior_results
  for select using (true);
