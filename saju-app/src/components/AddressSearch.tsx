/**
 * Role: 다음 주소 API를 이용한 도로명 주소 검색
 * Key Features: 주소 검색 팝업, 선택된 주소 + 좌표 반환
 * Dependencies: 다음 주소 API (스크립트)
 */
"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    daum: {
      Postcode: new (config: {
        oncomplete: (data: { roadAddress: string; jibunAddress: string }) => void;
      }) => { open: () => void };
    };
  }
}

export default function AddressSearch({
  onSelect,
}: {
  onSelect: (address: string) => void;
}) {
  useEffect(() => {
    // 다음 주소 API 스크립트 로드
    const script = document.createElement("script");
    script.src = "//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
    script.async = true;
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const handleSearch = () => {
    new window.daum.Postcode({
      oncomplete: (data) => {
        onSelect(data.roadAddress || data.jibunAddress);
      },
    }).open();
  };

  return (
    <button
      type="button"
      onClick={handleSearch}
      className="w-full rounded-xl border-2 border-dashed border-gray-300 px-4 py-4 text-sm text-gray-600 hover:border-primary-400 hover:text-primary-600 transition-colors"
    >
      클릭하여 주소 검색
    </button>
  );
}
