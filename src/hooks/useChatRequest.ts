import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

export const CHAT_REQUEST_MAX_LENGTH = 500;

// 1:1 대화 요청 보내기 (로그인 필요)
export const useSendChatRequest = () =>
  useMutation({
    mutationFn: async (request: { receiverId: number; message: string }) => {
      await apiClient.post(API_ENDPOINTS.CHAT.REQUEST, request);
    },
  });
