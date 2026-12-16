// 커뮤니티 글 주소. 단지 id를 모를 때(즐겨찾기 목록 등)는 /feeds/... 를 쓴다
const valid = (apartmentId?: number): apartmentId is number =>
  apartmentId !== undefined && Number.isFinite(apartmentId) && apartmentId > 0;

export const feedDetailPath = (feedId: number, apartmentId?: number) =>
  valid(apartmentId) ? `/apart-info/${apartmentId}/detail/${feedId}` : `/feeds/${feedId}`;

export const feedEditPath = (feedId: number, apartmentId?: number) =>
  valid(apartmentId) ? `/apart-info/${apartmentId}/write/${feedId}` : `/feeds/${feedId}/edit`;

export const communityPath = (apartmentId?: number) =>
  valid(apartmentId) ? `/apart-info/${apartmentId}/community` : null;
