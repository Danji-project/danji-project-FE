import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/stores/useAuthStore";
import { type ApiErrorResponse, type ApiResponse, HttpStatus } from "./types";

// 쿠키 기반 인증: 모든 axios 요청에 쿠키를 실어 보낸다
axios.defaults.withCredentials = true;

const baseConfig: AxiosRequestConfig = {
  baseURL: "/api",
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
};

export const createApiClient = (
  config: AxiosRequestConfig = {}
): AxiosInstance => {
  const instance = axios.create({ ...baseConfig, ...config });

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorResponse>) => {
      if (error.response) {
        const { status } = error.response;

        // 인증 만료: 로그인 화면으로
        if (
          status === HttpStatus.UNAUTHORIZED &&
          window.location.pathname !== "/login"
        ) {
          useAuthStore.getState().setLoggedIn(false);
          window.location.href = "/login";
        }

        error.response.data = {
          ...error.response.data,
          status,
          message:
            error.response.data?.message ?? "요청 처리 중 오류가 발생했습니다.",
        };
      } else if (error.request && error.config) {
        // 요청은 갔지만 응답이 없음 (네트워크 오류 등)
        error.response = {
          data: {
            message: "서버에 연결할 수 없습니다. 인터넷 연결을 확인해주세요.",
            status: 0,
          },
          status: 0,
          statusText: "Network Error",
          headers: {},
          config: error.config,
        };
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

export const apiClient = createApiClient();

// 타입이 지정된 요청 메서드
export const apiService = {
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    apiClient.get<ApiResponse<T>>(url, config),

  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.post<ApiResponse<T>>(url, data, config),

  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.put<ApiResponse<T>>(url, data, config),

  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.patch<ApiResponse<T>>(url, data, config),

  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    apiClient.delete<ApiResponse<T>>(url, config),
};
