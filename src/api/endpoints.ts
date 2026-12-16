// API 엔드포인트 (apiClient의 baseURL "/api" 뒤에 붙는 경로)
// 백엔드(danji-project-BE) 컨트롤러의 @RequestMapping 기준.
// 세부 엔드포인트는 기능을 연동할 때 new-api-hook 스킬로 추가한다.
export const API_ENDPOINTS = {
  MEMBER: "/member",
  MAIL: "/mail",
  APARTMENT: "/apartment",
  SEARCH: "/search",
  BOOKMARKS: "/bookmarks",
  COMMUNITY: {
    FEEDS: "/community/feeds",
  },
  CHAT: {
    BASE: "/chat",
    REQUEST: "/chat/request",
    WS_TOKEN: "/ws/token",
  },
} as const;
