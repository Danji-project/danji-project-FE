import { isAxiosError } from "axios";
import type { ApiErrorResponse } from "@/api/types";

// 에러에서 HTTP 상태 코드 (네트워크 오류는 0)
export const getErrorStatus = (error: unknown): number | undefined =>
  isAxiosError<ApiErrorResponse>(error) ? error.response?.status : undefined;

// 에러에서 사용자에게 보여줄 메시지
export const getErrorMessage = (
  error: unknown,
  fallback = "요청 처리 중 오류가 발생했습니다."
): string =>
  (isAxiosError<ApiErrorResponse>(error) && error.response?.data?.message) ||
  fallback;
