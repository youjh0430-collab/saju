/**
 * Role: 도면 이미지 업로드 → Supabase Storage 저장
 * Key Features: 파일 업로드, 공개 URL 반환
 * Dependencies: @/lib/supabase
 */
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json(
      { error: "파일이 없습니다" },
      { status: 400 }
    );
  }

  // 고유 파일명 생성
  const fileName = `floor-plans/${Date.now()}-${file.name}`;

  const { data, error } = await supabase.storage
    .from("uploads")
    .upload(fileName, file, {
      contentType: file.type,
    });

  if (error) {
    return NextResponse.json(
      { error: "업로드 실패: " + error.message },
      { status: 500 }
    );
  }

  // 공개 URL 반환
  const { data: urlData } = supabase.storage
    .from("uploads")
    .getPublicUrl(data.path);

  return NextResponse.json({ url: urlData.publicUrl });
}
