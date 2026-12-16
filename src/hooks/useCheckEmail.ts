import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

// 이메일 중복 확인. 사용 가능하면 200, 이미 있으면 409
export const useCheckEmail = () =>
  useMutation({
    mutationFn: async (email: string) => {
      await apiClient.post(API_ENDPOINTS.MEMBER.CHECK_EMAIL, { email });
    },
  });
