import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApartmentSummary, ApiResponse } from "@/api/types";

export const SEARCH_PAGE_SIZE = 20;
const KEYWORD_LIMIT = 10;

interface SearchApartmentsResponse {
  apartments: ApartmentSummary[];
  totalResultCount: number;
  lastPage: boolean;
}

interface KeywordResponse {
  keyword: string;
}

export const searchKeys = {
  all: ["search"] as const,
  apartments: (keyword: string) => ["search", "apartments", keyword] as const,
  popularKeywords: ["search", "popular-keywords"] as const,
  recentKeywords: ["search", "recent-keywords"] as const,
  recentApartments: ["search", "recent-apartments"] as const,
};

// 단지 검색 (커서 페이지네이션). 다음 페이지 커서는 마지막 단지의 id
// 로그인 상태에서 결과가 있으면 서버가 최근 검색어로 저장한다
export const useSearchApartments = (keyword: string) =>
  useInfiniteQuery({
    queryKey: searchKeys.apartments(keyword),
    queryFn: async ({ pageParam }) => {
      const res = await apiClient.get<ApiResponse<SearchApartmentsResponse>>(
        API_ENDPOINTS.SEARCH.APARTMENTS,
        { params: { keyword, lastIndex: pageParam, limit: SEARCH_PAGE_SIZE } }
      );
      return res.data.data;
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.lastPage ? undefined : lastPage.apartments.at(-1)?.id,
    enabled: keyword.length > 0,
  });

const keywordsQuery = (url: string) => async () => {
  const res = await apiClient.get<ApiResponse<KeywordResponse[]>>(url, {
    params: { limit: KEYWORD_LIMIT },
  });
  return res.data.data.map((item) => item.keyword);
};

// 인기 검색어
export const usePopularKeywords = () =>
  useQuery({
    queryKey: searchKeys.popularKeywords,
    queryFn: keywordsQuery(API_ENDPOINTS.SEARCH.POPULAR_KEYWORDS),
  });

// 최근 검색어 (비로그인이면 서버가 빈 배열을 준다)
export const useRecentKeywords = (enabled: boolean) =>
  useQuery({
    queryKey: searchKeys.recentKeywords,
    queryFn: keywordsQuery(API_ENDPOINTS.SEARCH.RECENT_KEYWORDS),
    enabled,
  });

// 최근 본 단지
export const useRecentApartments = (enabled: boolean) =>
  useQuery({
    queryKey: searchKeys.recentApartments,
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<ApartmentSummary[]>>(
        API_ENDPOINTS.SEARCH.RECENT_APARTMENTS
      );
      return res.data.data;
    },
    enabled,
  });
