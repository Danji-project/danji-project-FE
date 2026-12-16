import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";

/** 서버 VisitorCarService.MAX_VISIT_DAYS: 방문 기간은 최대 7일 */
export const VISIT_MAX_DAYS = 7;

/** 서버가 조회 시각 기준으로 계산한 상태 */
export type VisitorCarStatus = "SCHEDULED" | "VISITING" | "ENDED";

// VisitorCarResponse
export interface VisitorCar {
  visitorCarId: number;
  apartmentId: number;
  apartmentName: string;
  carNumber: string;
  visitorName: string | null;
  phoneNumber: string | null;
  purpose: string | null;
  /** "YYYY-MM-DDTHH:mm:ss" */
  visitStartAt: string;
  visitEndAt: string;
  memo: string | null;
  status: VisitorCarStatus;
  createdAt: string;
}

// CreateVisitorCarRequest
export interface CreateVisitorCarRequest {
  apartmentId: number;
  carNumber: string;
  visitorName?: string;
  phoneNumber?: string;
  purpose?: string;
  /** "YYYY-MM-DDTHH:mm" */
  visitStartAt: string;
  visitEndAt: string;
  memo?: string;
}

export const visitorCarKeys = {
  all: ["visitor-cars"] as const,
  list: ["visitor-cars", "list"] as const,
  detail: (carId: number) => ["visitor-cars", "detail", carId] as const,
};

// 내가 등록한 방문 차량 (방문 시작 최신순)
export const useVisitorCars = () =>
  useQuery({
    queryKey: visitorCarKeys.list,
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<VisitorCar[]>>(API_ENDPOINTS.VISITOR_CARS.BASE);
      return res.data.data;
    },
  });

// 방문 차량 상세 (본인 또는 관리자)
export const useVisitorCar = (carId: number) =>
  useQuery({
    queryKey: visitorCarKeys.detail(carId),
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<VisitorCar>>(API_ENDPOINTS.VISITOR_CARS.DETAIL(carId));
      return res.data.data;
    },
    enabled: Number.isFinite(carId) && carId > 0,
    retry: false,
  });

// 방문 차량 등록 (해당 단지 입주민만). 성공하면 등록된 차량
export const useCreateVisitorCar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateVisitorCarRequest) => {
      const res = await apiClient.post<ApiResponse<VisitorCar>>(API_ENDPOINTS.VISITOR_CARS.BASE, request);
      return res.data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: visitorCarKeys.all }),
  });
};

// 방문 차량 삭제
export const useDeleteVisitorCar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (carId: number) => {
      await apiClient.delete(API_ENDPOINTS.VISITOR_CARS.DETAIL(carId));
    },
    onSuccess: (_, carId) => {
      queryClient.removeQueries({ queryKey: visitorCarKeys.detail(carId) });
      queryClient.invalidateQueries({ queryKey: visitorCarKeys.list });
    },
  });
};
