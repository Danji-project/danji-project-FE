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
  MEMBER_APARTMENTS: {
    BASE: "/member-apartments",
    DETAIL: (memberApartmentId: number) => `/member-apartments/${memberApartmentId}`,
  },
  MAIL: {
    SEND_CODE: "/mail/certification-code/send",
    VERIFY_CODE: "/mail/certification-code/verify",
  },
  APARTMENT: {
    BASE: "/apartment",
    DETAIL: (apartmentId: number) => `/apartment/${apartmentId}`,
    FACILITIES: (apartmentId: number) => `/apartment/${apartmentId}/facilities`,
  },
  FACILITIES: {
    DETAIL: (facilityId: number) => `/facilities/${facilityId}`,
    /** GET ?date=YYYY-MM-DD: 시간대별 예약 현황 */
    AVAILABILITY: (facilityId: number) => `/facilities/${facilityId}/availability`,
    /** POST: 예약 (로그인, 해당 단지 입주민만) */
    RESERVATIONS: (facilityId: number) => `/facilities/${facilityId}/reservations`,
  },
  VISITOR_CARS: {
    /** GET 내 목록(?apartmentId), POST 등록 */
    BASE: "/visitor-cars",
    /** GET 상세, DELETE 삭제 */
    DETAIL: (carId: number) => `/visitor-cars/${carId}`,
  },
  FACILITY_RESERVATIONS: {
    MINE: "/facility-reservations/me",
    /** GET 상세, DELETE 취소 */
    DETAIL: (reservationId: number) => `/facility-reservations/${reservationId}`,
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
    FEEDS: "/bookmarks/feeds",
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
    DIRECT_ROOMS: "/chat/direct",
    GROUP_ROOMS: "/chat/group",
    ROOM: (roomId: number) => `/chat/room/${roomId}`,
    REQUEST: "/chat/request",
    REQUESTS_SENT: "/chat/request/sent",
    REQUESTS_RECEIVED: "/chat/request/received",
    REQUEST_APPROVE: (requestId: number) => `/chat/request/${requestId}/approve`,
    REQUEST_REJECT: (requestId: number) => `/chat/request/${requestId}/reject`,
    /** DELETE: 보낸 요청 취소 */
    REQUEST_CANCEL: (requestId: number) => `/chat/request/${requestId}`,
    /** POST: WebSocket 연결용 임시 토큰 (3분) */
    WS_TOKEN: "/ws/token",
  },
} as const;
