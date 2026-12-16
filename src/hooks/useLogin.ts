import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";

export interface LoginRequest {
  loginId: string;
  password: string;
}

// 이메일 로그인. 성공 시 서버가 access·refresh 쿠키를 심고, 실패 시 400
export const useLogin = () => {
  const setLoggedIn = useAuthStore((s) => s.setLoggedIn);

  return useMutation({
    mutationFn: async (request: LoginRequest) => {
      await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, request);
    },
    onSuccess: () => setLoggedIn(true),
  });
};
