import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";

// GET /api/member (MyPageResponse)
export interface MyInfo {
  /** 프로필 이미지 URL */
  fileId: string | null;
  name: string;
  nickname: string;
  email: string;
  phoneNumber: string;
  memberApartmentId: number | null;
  apartmentId: number | null;
  apartmentName: string | null;
  region: string | null;
  location: string | null;
  building: string | null;
  unit: string | null;
  moveInDate: string | null;
  numberOfResidents: number | null;
  carNumbers: string[] | null;
}

export const myInfoKey = ["member", "me"] as const;

// 내 정보 (로그인 상태에서만 호출)
export const useMyInfo = (enabled: boolean) =>
  useQuery({
    queryKey: myInfoKey,
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<MyInfo>>(API_ENDPOINTS.MEMBER.BASE);
      return res.data.data;
    },
    enabled,
    staleTime: 5 * 60 * 1000,
  });

// 서버가 차량 번호를 쉼표로 이어 저장해, 없으면 "" 하나가 올 수 있어 걸러 낸다
export const carNumbersOf = (me: MyInfo) =>
  (me.carNumbers ?? []).filter((car) => car.trim() !== "");
