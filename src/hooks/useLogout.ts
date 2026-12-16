import { useMutation, useQueryClient } from "@tanstack/react-query";
import { chatSocket } from "@/api/chatSocket";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { useAuthStore } from "@/stores/useAuthStore";

// 로그아웃: 서버가 access·refresh 쿠키를 지운다. 실패해도 클라이언트 상태는 정리
export const useLogout = () => {
  const queryClient = useQueryClient();
  const setLoggedIn = useAuthStore((s) => s.setLoggedIn);

  return useMutation({
    mutationFn: async () => {
      await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    },
    onSettled: () => {
      chatSocket.disconnect();
      setLoggedIn(false);
      queryClient.clear();
    },
  });
};
