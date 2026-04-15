/**
 * Role: 카카오맵 표시 및 주변 환경 시각화
 * Key Features: 주소 기반 좌표 변환, 지도 표시, 주변 시설 마커
 * Dependencies: 카카오맵 API
 */
"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    kakao: {
      maps: {
        load: (callback: () => void) => void;
        Map: new (container: HTMLElement, options: { center: unknown; level: number }) => {
          setCenter: (coords: unknown) => void;
        };
        LatLng: new (lat: number, lng: number) => unknown;
        Marker: new (config: { map: unknown; position: unknown }) => unknown;
        services: {
          Geocoder: new () => {
            addressSearch: (
              address: string,
              callback: (result: { x: string; y: string }[], status: string) => void
            ) => void;
          };
          Status: { OK: string };
        };
      };
    };
  }
}

export default function KakaoMap({
  address,
  onCoordsFound,
}: {
  address: string;
  onCoordsFound?: (lat: number, lng: number) => void;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_API_KEY}&autoload=false&libraries=services`;
    script.async = true;
    script.onload = () => {
      window.kakao.maps.load(() => setLoaded(true));
    };
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (!loaded || !mapRef.current || !address) return;

    const geocoder = new window.kakao.maps.services.Geocoder();

    geocoder.addressSearch(address, (result, status) => {
      if (status === window.kakao.maps.services.Status.OK) {
        const lat = parseFloat(result[0].y);
        const lng = parseFloat(result[0].x);
        const coords = new window.kakao.maps.LatLng(lat, lng);

        const map = new window.kakao.maps.Map(mapRef.current!, {
          center: coords,
          level: 4,
        });

        new window.kakao.maps.Marker({ map, position: coords });

        onCoordsFound?.(lat, lng);
      }
    });
  }, [loaded, address, onCoordsFound]);

  return (
    <div
      ref={mapRef}
      className="h-64 w-full rounded-xl border border-gray-200 bg-gray-100"
    />
  );
}
