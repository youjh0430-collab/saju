/**
 * Role: 도면 이미지 업로드 (드래그앤드롭 + 클릭)
 * Key Features: 드래그앤드롭, 미리보기, Supabase 업로드
 * Dependencies: @/app/api/upload
 */
"use client";

import { useState, useRef, useCallback } from "react";

export default function FloorPlanUploader({
  onUpload,
}: {
  onUpload: (url: string, file: File) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      // 미리보기
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);

      // 업로드
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.url) {
          onUpload(data.url, file);
        }
      } catch (err) {
        console.error("업로드 실패:", err);
      } finally {
        setIsUploading(false);
      }
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
        isDragging
          ? "border-primary-500 bg-primary-50"
          : "border-gray-300 hover:border-primary-400"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {preview ? (
        <div className="space-y-3">
          <img
            src={preview}
            alt="도면 미리보기"
            className="mx-auto max-h-64 rounded-xl"
          />
          {isUploading && (
            <p className="text-sm text-primary-600">업로드 중...</p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-4xl">📐</div>
          <p className="text-sm font-medium text-gray-600">
            도면 이미지를 드래그하거나 클릭하여 업로드
          </p>
          <p className="text-xs text-gray-400">PNG, JPG, WEBP 지원</p>
        </div>
      )}
    </div>
  );
}
