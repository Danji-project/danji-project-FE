import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";

// 소셜 로그인 후 받은 1회용 코드(social-code)를 쿠키(access·refresh)로 교환
export const useOAuthExchange = () => {
  const setLoggedIn = useAuthStore((s) => s.setLoggedIn);

  return useMutation({
    mutationFn: async (code: string) => {
      await apiClient.get(API_ENDPOINTS.AUTH.OAUTH_EXCHANGE, { params: { code } });
    },
    onSuccess: () => setLoggedIn(true),
  });
};
