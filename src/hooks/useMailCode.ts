import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { MailType } from "@/api/types";

/** 인증번호 유효시간 (서버 Redis TTL 3분) */
export const MAIL_CODE_TTL_SECONDS = 180;

// 인증번호 메일 전송
// SIGN_UP: 이미 가입된 메일이면 409 / FIND_PASSWORD: 가입되지 않은 메일이면 404
export const useSendMailCode = () =>
  useMutation({
    mutationFn: async ({ email, type }: { email: string; type: MailType }) => {
      await apiClient.post(API_ENDPOINTS.MAIL.SEND_CODE, { mail: email, type });
    },
  });

// 인증번호 확인. 불일치·만료면 400
export const useVerifyMailCode = () =>
  useMutation({
    mutationFn: async ({ email, code }: { email: string; code: string }) => {
      await apiClient.get(API_ENDPOINTS.MAIL.VERIFY_CODE, { params: { email, code } });
    },
  });
