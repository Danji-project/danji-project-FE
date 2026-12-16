// API 엔드포인트 (apiClient의 baseURL "/api" 뒤에 붙는 경로)
// 백엔드(danji-project-BE) 컨트롤러 기준. 기능을 연동할 때 new-api-hook 스킬로 추가한다.
export const API_ENDPOINTS = {
  // Security 필터가 처리 (컨트롤러 없음)
  AUTH: {
    LOGIN: "/login",
    LOGOUT: "/logout",
    OAUTH_EXCHANGE: "/oauth/exchange",
  },
  MEMBER: {
    BASE: "/member",
    SIGN_UP: "/member/signup",
    CHECK_EMAIL: "/member/check-email-duplication",
    FIND_ID: "/member/find-id",
    RESET_PASSWORD: "/member/reset-password",
  },
  MAIL: {
    SEND_CODE: "/mail/certification-code/send",
    VERIFY_CODE: "/mail/certification-code/verify",
  },
  APARTMENT: {
    BASE: "/apartment",
    DETAIL: (apartmentId: number) => `/apartment/${apartmentId}`,
  },
  SEARCH: {
    APARTMENTS: "/search",
    POPULAR_KEYWORDS: "/search/popular-keywords",
    RECENT_KEYWORDS: "/search/recent-keywords",
    RECENT_APARTMENTS: "/search/recent-apartment",
  },
  BOOKMARKS: {
    APARTMENTS: "/bookmarks/apartments",
    APARTMENT: (apartmentId: number) => `/bookmarks/apartments/${apartmentId}`,
    FEED: (feedId: number) => `/bookmarks/feeds/${feedId}`,
  },
  COMMUNITY: {
    FEEDS: "/community/feeds",
    FEED: (feedId: number) => `/community/feeds/${feedId}`,
    FEED_VIEW: (feedId: number) => `/community/feeds/${feedId}/view`,
    REACTIONS: (feedId: number) => `/community/${feedId}/reactions`,
    COMMENTS: (feedId: number) => `/community/feeds/${feedId}/comments`,
    COMMENT: (feedId: number, commentId: number) =>
      `/community/feeds/${feedId}/comments/${commentId}`,
  },
  CHAT: {
    BASE: "/chat",
    REQUEST: "/chat/request",
    WS_TOKEN: "/ws/token",
  },
} as const;
