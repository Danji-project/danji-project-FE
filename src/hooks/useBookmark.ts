import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { searchKeys } from "./useSearch";

interface ToggleApartmentBookmarkRequest {
  apartmentId: number;
  /** true면 등록, false면 해제 */
  bookmarked: boolean;
}

// 단지 즐겨찾기 등록·해제 (로그인 필요). 성공하면 검색 결과를 다시 받아 isBookmarked를 맞춘다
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
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });
};
