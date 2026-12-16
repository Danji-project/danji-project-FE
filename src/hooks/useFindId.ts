import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";

export interface FindIdRequest {
  name: string;
  phoneNumber: string;
}

// 이름·휴대폰 번호로 아이디(이메일) 찾기. 회원 정보가 없으면 404
export const useFindId = () =>
  useMutation({
    mutationFn: async (request: FindIdRequest) => {
      const res = await apiClient.post<ApiResponse<string>>(
        API_ENDPOINTS.MEMBER.FIND_ID,
        request
      );
      return res.data.data;
    },
  });
