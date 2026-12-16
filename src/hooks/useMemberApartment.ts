import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { myInfoKey } from "./useMyInfo";

// CreateMemberApartmentRequest / UpdateMemberApartmentRequest
export interface MemberApartmentRequest {
  apartmentId: number;
  building: string;
  unit: string;
  /** YYYY-MM-DD */
  moveInDate: string;
  numberOfResidents: number;
  carNumbers: string[];
}

const useInvalidateMe = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: myInfoKey });
};

// 내 단지 등록 (memberApartmentId가 없을 때) 또는 수정
export const useSaveMemberApartment = () => {
  const invalidate = useInvalidateMe();

  return useMutation({
    mutationFn: async ({
      memberApartmentId,
      request,
    }: {
      memberApartmentId: number | null;
      request: MemberApartmentRequest;
    }) => {
      if (memberApartmentId) {
        await apiClient.put(API_ENDPOINTS.MEMBER_APARTMENTS.DETAIL(memberApartmentId), request);
      } else {
        await apiClient.post(API_ENDPOINTS.MEMBER_APARTMENTS.BASE, request);
      }
    },
    onSuccess: invalidate,
  });
};

// 내 단지 등록 해제
export const useDeleteMemberApartment = () => {
  const invalidate = useInvalidateMe();

  return useMutation({
    mutationFn: async (memberApartmentId: number) => {
      await apiClient.delete(API_ENDPOINTS.MEMBER_APARTMENTS.DETAIL(memberApartmentId));
    },
    onSuccess: invalidate,
  });
};
