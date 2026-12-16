export const SEARCH_INIT_PATH = "/search/search-init";

// 검색 결과 화면 경로
export const searchResultPath = (keyword: string) =>
  `/search/result?keyword=${encodeURIComponent(keyword)}`;
