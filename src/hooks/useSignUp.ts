import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";

export interface SignUpRequest {
  email: string;
  password: string;
  name: string;
  nickname: string;
  phoneNumber: string;
}

// 회원가입. 이메일·휴대폰 번호가 이미 있으면 409
export const useSignUp = () =>
  useMutation({
    mutationFn: async (request: SignUpRequest) => {
      await apiClient.post(API_ENDPOINTS.MEMBER.SIGN_UP, request);
    },
  });
