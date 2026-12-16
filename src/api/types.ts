// API 공통 타입

// 백엔드 응답 형식 (danji-project-BE common/response/ApiResponse)
// 성공: { code, message?, data }, 실패: { code, message }
export interface ApiResponse<T> {
  code: number;
  message?: string;
  data: T;
}

// API 에러 응답 (client.ts 인터셉터에서 message·status를 채움)
export interface ApiErrorResponse {
  code?: number;
  message: string;
  status: number;
}

// HTTP 상태 코드
export const HttpStatus = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export type HttpStatus = (typeof HttpStatus)[keyof typeof HttpStatus];

// 인증 메일 용도 (MailType)
export type MailType = "SIGN_UP" | "FIND_PASSWORD";

// 단지 요약 (검색 결과·최근 본 단지 카드)
// ApartmentSearchResponse / RecentViewedApartment
export interface ApartmentSummary {
  id: number;
  name: string;
  region: string;
  location: string;
  totalUnit: number;
  buildingCount: number;
  thumbnailFileUrl: string | null;
  /** 검색 결과에만 있음. 비로그인이면 false */
  isBookmarked?: boolean;
}
