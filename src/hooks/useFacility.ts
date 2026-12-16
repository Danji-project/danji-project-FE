import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";

// GET /api/apartment/{apartmentId}/facilities (FacilitySummaryResponse)
export interface FacilitySummary {
  facilityId: number;
  name: string;
  /** 분류 (헬스장, 독서실 등) */
  category: string | null;
  location: string | null;
  /** "HH:mm:ss" */
  openTime: string;
  closeTime: string;
  /** 이용 요금(원). null 또는 0이면 무료 */
  fee: number | null;
  reservable: boolean;
  thumbnailUrl: string | null;
}

// GET /api/facilities/{facilityId} (FacilityDetailResponse)
export interface FacilityDetail extends Omit<FacilitySummary, "thumbnailUrl"> {
  apartmentId: number;
  description: string | null;
  contact: string | null;
  /** 예약 단위(분), 예약 가능 시설만 */
  reservationUnitMinutes: number | null;
  /** 1회 최대 예약 시간(분) */
  maxReservationMinutes: number | null;
  /** 좌석 수. null이면 좌석 구분 없이 시간대별 1팀 */
  seatCount: number | null;
  images: { fullUrl: string; url: string }[];
}

export const facilityKeys = {
  list: (apartmentId: number) => ["facilities", "list", apartmentId] as const,
  detail: (facilityId: number) => ["facilities", "detail", facilityId] as const,
};

// 단지의 시설 목록 (로그인 불필요)
export const useFacilityList = (apartmentId: number) =>
  useQuery({
    queryKey: facilityKeys.list(apartmentId),
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<FacilitySummary[]>>(
        API_ENDPOINTS.APARTMENT.FACILITIES(apartmentId)
      );
      return res.data.data;
    },
    enabled: apartmentId > 0,
  });

// 시설 상세 (로그인 불필요). 없는 시설이면 404
export const useFacilityDetail = (facilityId: number) =>
  useQuery({
    queryKey: facilityKeys.detail(facilityId),
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<FacilityDetail>>(
        API_ENDPOINTS.FACILITIES.DETAIL(facilityId)
      );
      return res.data.data;
    },
    enabled: Number.isFinite(facilityId) && facilityId > 0,
    retry: false,
  });
