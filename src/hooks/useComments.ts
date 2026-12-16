import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";
import { feedKeys } from "./useFeeds";

const COMMENT_PAGE_SIZE = 20;

// GetCommentResponseDto (Swagger에는 빠져 있지만 서버는 대댓글을 childrenCommentDto로 준다)
export interface FeedComment {
  commentId: number;
  feedId: number;
  contents: string;
  createdAt: string;
  commentMemberResponseDto: { memberId: number; nickname: string; fileId: string | null };
  childrenCommentDto?: FeedComment[];
  isAuthor: boolean;
}

interface CommentPage {
  content: FeedComment[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const commentKeys = {
  list: (feedId: number) => ["comments", feedId] as const,
};

// 댓글 목록 (부모 댓글 기준 페이지, 로그인 필요)
export const useComments = (feedId: number) =>
  useInfiniteQuery({
    queryKey: commentKeys.list(feedId),
    queryFn: async ({ pageParam }) => {
      const res = await apiClient.get<ApiResponse<CommentPage>>(
        API_ENDPOINTS.COMMUNITY.COMMENTS(feedId),
        { params: { page: pageParam, size: COMMENT_PAGE_SIZE } }
      );
      return res.data.data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: feedId > 0,
  });

const useInvalidateComments = (feedId: number) => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: commentKeys.list(feedId) });
    queryClient.invalidateQueries({ queryKey: feedKeys.detail(feedId) });
  };
};

// 댓글·대댓글 작성 (parentId가 있으면 대댓글)
export const useCreateComment = (feedId: number) => {
  const invalidate = useInvalidateComments(feedId);

  return useMutation({
    mutationFn: async (request: { contents: string; parentId?: number }) => {
      await apiClient.post(API_ENDPOINTS.COMMUNITY.COMMENTS(feedId), request);
    },
    onSuccess: invalidate,
  });
};

// 댓글 삭제
export const useDeleteComment = (feedId: number) => {
  const invalidate = useInvalidateComments(feedId);

  return useMutation({
    mutationFn: async (commentId: number) => {
      await apiClient.delete(API_ENDPOINTS.COMMUNITY.COMMENT(feedId, commentId));
    },
    onSuccess: invalidate,
  });
};
