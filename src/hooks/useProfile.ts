import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { myInfoKey } from "./useMyInfo";

// PUT /api/member. 서버가 이름·닉네임·휴대폰 번호를 보낸 값으로 덮어쓰므로 셋 다 항상 보낸다.
// password는 null이면 바꾸지 않는다 (서버가 현재 비밀번호를 확인하지 않음)
export interface UpdateProfileRequest {
  name: string;
  nickname: string;
  phoneNumber: string;
  password: string | null;
}

// 프로필 수정 (+ 프로필 사진)
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ request, image }: { request: UpdateProfileRequest; image: File | null }) => {
      const formData = new FormData();
      formData.append("requestDto", new Blob([JSON.stringify(request)], { type: "application/json" }));
      if (image) formData.append("multipartFile", image);
      // 기본 Content-Type(JSON)이면 axios가 FormData를 JSON으로 바꾸므로 multipart로 지정
      await apiClient.put(API_ENDPOINTS.MEMBER.BASE, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myInfoKey }),
  });
};

// 회원 탈퇴. 비밀번호가 틀리면 서버가 500 "비밀번호가 일치하지 않습니다."를 준다
// (소셜 로그인 계정은 비밀번호가 없어 서버에서 탈퇴할 수 없다)
export const useDeleteAccount = () =>
  useMutation({
    mutationFn: async (password: string) => {
      await apiClient.delete(API_ENDPOINTS.MEMBER.BASE, { data: { password } });
    },
  });
