import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

export interface ResetPasswordRequest {
  email: string;
  password: string;
}

// 비밀번호 재설정 (이메일 인증을 마친 뒤 호출)
export const useResetPassword = () =>
  useMutation({
    mutationFn: async (request: ResetPasswordRequest) => {
      await apiClient.post(API_ENDPOINTS.MEMBER.RESET_PASSWORD, request);
    },
  });
