import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";
import { searchKeys } from "./useSearch";

const BOOKMARK_PAGE_SIZE = 20;

// ApartmentBookmarkResponse
export interface ApartmentBookmark {
  bookmarkId: number;
  apartmentId: number;
  name: string;
  region: string;
  location: string;
  totalUnit: number;
  buildingCount: number;
  thumbnailFileUrl: string | null;
}

// FeedBookmarkResponse (글이 속한 단지 id는 없다)
export interface FeedBookmark {
  bookmarkId: number;
  feedId: number;
  title: string;
  contents: string;
  thumbnailFileUrl: string | null;
  createdAt: string;
  viewCount: number;
  commentCount: number;
  reactionCount: number;
  bookmarkCount: number;
  memberId: number;
  nickname: string;
}

interface BookmarkPage<T> {
  bookmarkResponses: T[];
  lastPage: boolean;
}

export const bookmarkKeys = {
  all: ["bookmarks"] as const,
  apartments: ["bookmarks", "apartments"] as const,
  feeds: ["bookmarks", "feeds"] as const,
};

// 즐겨찾기 목록 (로그인 필요). 다음 페이지 커서는 마지막 bookmarkId
const useBookmarkList = <T extends { bookmarkId: number }>(
  queryKey: readonly string[],
  url: string
) =>
  useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam }) => {
      const res = await apiClient.get<ApiResponse<BookmarkPage<T>>>(url, {
        params: { lastIndex: pageParam, limit: BOOKMARK_PAGE_SIZE },
      });
      return res.data.data;
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.lastPage ? undefined : lastPage.bookmarkResponses.at(-1)?.bookmarkId,
    select: (data) => data.pages.flatMap((page) => page.bookmarkResponses),
  });

export const useApartmentBookmarks = () =>
  useBookmarkList<ApartmentBookmark>(bookmarkKeys.apartments, API_ENDPOINTS.BOOKMARKS.APARTMENTS);

export const useFeedBookmarks = () =>
  useBookmarkList<FeedBookmark>(bookmarkKeys.feeds, API_ENDPOINTS.BOOKMARKS.FEEDS);

interface ToggleApartmentBookmarkRequest {
  apartmentId: number;
  /** true면 등록, false면 해제 */
  bookmarked: boolean;
}

// 단지 즐겨찾기 등록·해제 (로그인 필요). 성공하면 검색 결과·즐겨찾기 목록을 다시 받는다
export const useToggleApartmentBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ apartmentId, bookmarked }: ToggleApartmentBookmarkRequest) => {
      const url = API_ENDPOINTS.BOOKMARKS.APARTMENT(apartmentId);
      if (bookmarked) await apiClient.post(url);
      else await apiClient.delete(url);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [...searchKeys.all, "apartments"] });
      queryClient.invalidateQueries({ queryKey: bookmarkKeys.all });
    },
  });
};

// 글 스크랩 해제 (즐겨찾기 목록에서)
export const useRemoveFeedBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (feedId: number) => {
      await apiClient.delete(API_ENDPOINTS.BOOKMARKS.FEED(feedId));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookmarkKeys.all }),
  });
};
