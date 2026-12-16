import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";

// GET /api/apartment/{id} (ApartmentInfoResponse)
export interface ApartmentInfo {
  name: string;
  region: string;
  location: string;
  totalUnit: number;
  parkingCapacity: number | null;
  buildingCount: number;
  /** 예: "101동~115동" */
  buildingRange: string | null;
  fileUrl: string | null;
  /** 단지 단체 채팅방 */
  chatroomId: number | null;
}

export const apartmentKeys = {
  detail: (apartmentId: number) => ["apartment", apartmentId] as const,
};

// 단지 정보. 없는 단지면 404 "존재하지 않는 아파트입니다."
// 로그인 상태면 서버가 최근 본 단지에 기록한다
export const useApartmentInfo = (apartmentId: number) =>
  useQuery({
    queryKey: apartmentKeys.detail(apartmentId),
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<ApartmentInfo>>(
        API_ENDPOINTS.APARTMENT.DETAIL(apartmentId)
      );
      return res.data.data;
    },
    enabled: Number.isFinite(apartmentId) && apartmentId > 0,
    retry: false,
  });
