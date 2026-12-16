import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";

/** 서버 한 번에 15개 (FeedCustomRepositoryImpl) */
export const FEED_PAGE_SIZE = 15;

export type FeedSort = "ALL" | "LATEST" | "POPULAR";
export type FeedType = "FEED" | "NOTICE";

// FeedDto
export interface FeedSummary {
  feedId: number;
  memberId: number;
  nickName: string;
  feedType: FeedType;
  title: string;
  contents: string;
  localDateTime: string;
  viewCount: number;
  reactionCount: number;
  commentCount: number;
  bookmarkCount: number;
  thumbnailFileUrl: string | null;
  isReacted: boolean;
}

/** 목록 한 줄을 그리는 데 필요한 값 (즐겨찾기 응답에는 feedType이 없다) */
export type FeedItemData = Omit<FeedSummary, "feedType">;

interface FeedListResponse {
  feedDtoList: FeedSummary[];
  cursorDate: string;
  listSize: number;
}

// FeedDetailResponseDto
export interface FeedDetail {
  feedId: number;
  title: string;
  contents: string;
  createdAt: string;
  feedMemberResponseDto: { memberId: number; nickname: string };
  s3ObjectResponseDtoList: { fullUrl: string; url: string }[];
  viewCount: number;
  reactionCount: number;
  commentCount: number;
  bookmarkCount: number;
  isReacted: boolean;
  isBookmarked: boolean;
  isAuthor: boolean;
}

export interface FeedForm {
  title: string;
  contents: string;
  files: File[];
}

export const feedKeys = {
  all: ["feeds"] as const,
  list: (apartmentId: number, sort: FeedSort, feedType: FeedType) =>
    ["feeds", "list", apartmentId, sort, feedType] as const,
  detail: (feedId: number) => ["feeds", "detail", feedId] as const,
};

// 피드 목록. 커서는 마지막 글의 작성 시각이고, 서버가 "이하(<=)"로 조회해
// 경계의 글이 다음 페이지에 다시 오므로 feedId로 중복을 걸러 쓴다.
// 인기순은 날짜 커서와 맞지 않아 첫 페이지만 받는다. feedType: 일반글(FEED) / 공지사항(NOTICE)
export const useFeedList = (apartmentId: number, sort: FeedSort, feedType: FeedType) =>
  useInfiniteQuery({
    queryKey: feedKeys.list(apartmentId, sort, feedType),
    queryFn: async ({ pageParam }) => {
      const res = await apiClient.get<ApiResponse<FeedListResponse>>(
        API_ENDPOINTS.COMMUNITY.FEEDS,
        { params: { apartmentId, sort, feedType, cursorDate: pageParam } }
      );
      return res.data.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      sort === "POPULAR" || lastPage.listSize < FEED_PAGE_SIZE ? undefined : lastPage.cursorDate,
    select: (data) => {
      const seen = new Set<number>();
      return data.pages
        .flatMap((page) => page.feedDtoList)
        .filter((feed) => (seen.has(feed.feedId) ? false : (seen.add(feed.feedId), true)));
    },
    enabled: apartmentId > 0,
  });

// 피드 상세 (로그인 필요)
export const useFeedDetail = (feedId: number) =>
  useQuery({
    queryKey: feedKeys.detail(feedId),
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<FeedDetail>>(API_ENDPOINTS.COMMUNITY.FEED(feedId));
      return res.data.data;
    },
    enabled: feedId > 0,
    retry: false,
  });

// 조회수 증가
export const useIncreaseFeedView = () =>
  useMutation({
    mutationFn: async (feedId: number) => {
      await apiClient.post(API_ENDPOINTS.COMMUNITY.FEED_VIEW(feedId));
    },
  });

// apiClient 기본 Content-Type이 JSON이면 axios가 FormData를 JSON으로 바꾸므로 multipart로 지정
// (브라우저가 boundary를 붙인다)
const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

// multipart: requestDto(JSON) + 이미지 파일들
const toFormData = (requestDto: object, files: File[], deleteFileUrls?: string[]) => {
  const formData = new FormData();
  formData.append(
    "requestDto",
    new Blob([JSON.stringify(requestDto)], { type: "application/json" })
  );
  files.forEach((file) => formData.append("multipartFileList", file));
  deleteFileUrls?.forEach((url) => formData.append("deleteFileUrls", url));
  return formData;
};

interface CreatedFeed {
  id: number;
}

// 피드 작성. 성공하면 새 글 id
export const useCreateFeed = (apartmentId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, contents, files }: FeedForm) => {
      const res = await apiClient.post<ApiResponse<CreatedFeed>>(
        API_ENDPOINTS.COMMUNITY.FEEDS,
        toFormData({ title, contents, feedType: "FEED" satisfies FeedType, apartmentId }, files),
        MULTIPART
      );
      return res.data.data.id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: feedKeys.all }),
  });
};

// 피드 수정
export const useUpdateFeed = (feedId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      contents,
      files,
      deleteFileUrls,
    }: FeedForm & { deleteFileUrls: string[] }) => {
      await apiClient.put(
        API_ENDPOINTS.COMMUNITY.FEED(feedId),
        toFormData({ title, contents }, files, deleteFileUrls),
        MULTIPART
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: feedKeys.all }),
  });
};

// 피드 삭제
export const useDeleteFeed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (feedId: number) => {
      await apiClient.delete(API_ENDPOINTS.COMMUNITY.FEED(feedId));
    },
    onSuccess: (_, feedId) => {
      queryClient.removeQueries({ queryKey: feedKeys.detail(feedId) });
      queryClient.invalidateQueries({ queryKey: [...feedKeys.all, "list"] });
    },
  });
};

interface ToggleRequest {
  feedId: number;
  /** true면 등록, false면 해제 */
  on: boolean;
}

// 상세 캐시를 바로 고치고, 실패하면 되돌린다
const useOptimisticFeedToggle = (
  request: (req: ToggleRequest) => Promise<unknown>,
  apply: (feed: FeedDetail, on: boolean) => FeedDetail
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: request,
    onMutate: async ({ feedId, on }) => {
      const key = feedKeys.detail(feedId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<FeedDetail>(key);
      if (previous) queryClient.setQueryData(key, apply(previous, on));
      return { previous };
    },
    onError: (_error, { feedId }, context) => {
      if (context?.previous) queryClient.setQueryData(feedKeys.detail(feedId), context.previous);
    },
    onSettled: (_data, _error, { feedId }) => {
      queryClient.invalidateQueries({ queryKey: feedKeys.detail(feedId) });
      queryClient.invalidateQueries({ queryKey: [...feedKeys.all, "list"] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });
};

// 좋아요
export const useToggleFeedReaction = () =>
  useOptimisticFeedToggle(
    async ({ feedId, on }) => {
      const url = API_ENDPOINTS.COMMUNITY.REACTIONS(feedId);
      return on ? apiClient.post(url) : apiClient.delete(url);
    },
    (feed, on) => ({
      ...feed,
      isReacted: on,
      reactionCount: Math.max(0, feed.reactionCount + (on ? 1 : -1)),
    })
  );

// 스크랩 (피드 북마크)
export const useToggleFeedBookmark = () =>
  useOptimisticFeedToggle(
    async ({ feedId, on }) => {
      const url = API_ENDPOINTS.BOOKMARKS.FEED(feedId);
      return on ? apiClient.post(url) : apiClient.delete(url);
    },
    (feed, on) => ({
      ...feed,
      isBookmarked: on,
      bookmarkCount: Math.max(0, feed.bookmarkCount + (on ? 1 : -1)),
    })
  );
