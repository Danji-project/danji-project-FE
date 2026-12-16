import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";

/** 서버 FacilityReservationService.MAX_DAYS_AHEAD: 오늘부터 30일 뒤까지 예약 가능 */
export const RESERVATION_MAX_DAYS_AHEAD = 30;

// FacilityAvailabilityResponse.Slot
export interface AvailabilitySlot {
  /** "HH:mm:ss" */
  startTime: string;
  endTime: string;
  /** 예약 가능 (지난 시간·꽉 찬 시간대는 false) */
  available: boolean;
  /** 남은 좌석 수. 좌석이 없는 시설이면 null */
  remainingSeatCount: number | null;
  reservedSeatNumbers: number[];
}

// GET /api/facilities/{facilityId}/availability (FacilityAvailabilityResponse)
export interface FacilityAvailability {
  facilityId: number;
  date: string;
  openTime: string;
  closeTime: string;
  reservationUnitMinutes: number;
  maxReservationMinutes: number;
  /** null이면 좌석 구분 없이 시간대별 1팀 */
  seatCount: number | null;
  slots: AvailabilitySlot[];
}

export type ReservationStatus = "RESERVED" | "CANCELED";

// ReservationResponse
export interface Reservation {
  reservationId: number;
  facilityId: number;
  facilityName: string;
  facilityLocation: string | null;
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:mm:ss" */
  startTime: string;
  endTime: string;
  seatNumber: number | null;
  status: ReservationStatus;
  createdAt: string;
}

// CreateReservationRequest
export interface CreateReservationRequest {
  date: string;
  /** "HH:mm" */
  startTime: string;
  endTime: string;
  /** 좌석이 없는 시설이면 보내지 않는다 */
  seatNumber?: number;
}

export const reservationKeys = {
  all: ["facility-reservations"] as const,
  availability: (facilityId: number, date: string) =>
    ["facility-reservations", "availability", facilityId, date] as const,
  mine: ["facility-reservations", "mine"] as const,
  detail: (reservationId: number) => ["facility-reservations", "detail", reservationId] as const,
};

// 날짜별 시간대 현황 (로그인 불필요)
export const useFacilityAvailability = (facilityId: number, date: string) =>
  useQuery({
    queryKey: reservationKeys.availability(facilityId, date),
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<FacilityAvailability>>(
        API_ENDPOINTS.FACILITIES.AVAILABILITY(facilityId),
        { params: { date } }
      );
      return res.data.data;
    },
    enabled: facilityId > 0 && !!date,
  });

// 시설 예약. 입주민이 아니면 403, 이미 예약된 좌석·시간이면 409
export const useCreateReservation = (facilityId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateReservationRequest) => {
      const res = await apiClient.post<ApiResponse<Reservation>>(
        API_ENDPOINTS.FACILITIES.RESERVATIONS(facilityId),
        request
      );
      return res.data.data;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
  });
};

// 내 예약 목록 (이용일 최신순, 취소 포함)
export const useMyReservations = () =>
  useQuery({
    queryKey: reservationKeys.mine,
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Reservation[]>>(
        API_ENDPOINTS.FACILITY_RESERVATIONS.MINE
      );
      return res.data.data;
    },
  });

// 예약 상세 (본인 또는 관리자)
export const useReservation = (reservationId: number) =>
  useQuery({
    queryKey: reservationKeys.detail(reservationId),
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Reservation>>(
        API_ENDPOINTS.FACILITY_RESERVATIONS.DETAIL(reservationId)
      );
      return res.data.data;
    },
    enabled: Number.isFinite(reservationId) && reservationId > 0,
    retry: false,
  });

// 예약 취소 (이용 시작 전까지)
export const useCancelReservation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reservationId: number) => {
      await apiClient.delete(API_ENDPOINTS.FACILITY_RESERVATIONS.DETAIL(reservationId));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
  });
};
