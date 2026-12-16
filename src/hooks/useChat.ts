import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import type { ApiResponse } from "@/api/types";
import { getErrorStatus } from "@/utils/apiError";

// MemberInformation
export interface ChatMember {
  id: number;
  nickname: string;
  profileUrl: string | null;
}

export type ChatRoomType = "direct" | "group";

// ChatroomSummaryResponse. memberInformation은 마지막 메시지를 보낸 사람
// (대화가 없으면 서버가 내 정보를 넣는다)
export interface ChatRoomSummary {
  chatroomId: number;
  memberInformation: ChatMember;
  chatMessage: string;
  messageCreatedAt: string;
}

// ChatMessageResponse
export interface ChatMessage {
  id: string;
  chatroomId: number;
  sender: ChatMember;
  message: string;
  imageUrl: string | null;
  createdAt: string;
}

// ChatroomDetailsResponse (메시지는 최신순으로 온다)
export interface ChatRoomDetail {
  chatroomName: string | null;
  memberCount: number;
  chatMessageResponses: ChatMessage[];
  memberInformationList: ChatMember[];
}

export type ChatRequestStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ChatRequestBox = "received" | "sent";

// ChatRequestResponse. memberInformation은 상대방
export interface ChatRequest {
  requestId: number;
  message: string;
  memberInformation: ChatMember;
  status: ChatRequestStatus;
  createdAt: string;
}

export const chatKeys = {
  all: ["chat"] as const,
  rooms: (type: ChatRoomType) => ["chat", "rooms", type] as const,
  room: (roomId: number) => ["chat", "room", roomId] as const,
  requests: (box: ChatRequestBox) => ["chat", "requests", box] as const,
};

// 1:1 / 단체 채팅방 목록
export const useChatRooms = (type: ChatRoomType) =>
  useQuery({
    queryKey: chatKeys.rooms(type),
    queryFn: async () => {
      const url =
        type === "direct" ? API_ENDPOINTS.CHAT.DIRECT_ROOMS : API_ENDPOINTS.CHAT.GROUP_ROOMS;
      const res = await apiClient.get<ApiResponse<ChatRoomSummary[]>>(url);
      return res.data.data;
    },
  });

// 채팅방 정보·지난 메시지. 참여 전이면 403이라, 구독(=참여) 직후에는 잠깐 뒤 다시 시도한다
export const useChatRoomDetail = (roomId: number, enabled: boolean) =>
  useQuery({
    queryKey: chatKeys.room(roomId),
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<ChatRoomDetail>>(API_ENDPOINTS.CHAT.ROOM(roomId));
      return res.data.data;
    },
    enabled: enabled && roomId > 0,
    retry: (count, error) => getErrorStatus(error) === 403 && count < 3,
    retryDelay: 500,
  });

// 받은 / 보낸 대화 요청
export const useChatRequests = (box: ChatRequestBox) =>
  useQuery({
    queryKey: chatKeys.requests(box),
    queryFn: async () => {
      const url =
        box === "received" ? API_ENDPOINTS.CHAT.REQUESTS_RECEIVED : API_ENDPOINTS.CHAT.REQUESTS_SENT;
      const res = await apiClient.get<ApiResponse<ChatRequest[]>>(url);
      return res.data.data;
    },
  });

type RequestAction = "approve" | "reject" | "cancel";

// 요청 수락·거절(받은 요청), 취소(보낸 요청). 수락하면 1:1 채팅방이 생긴다
export const useChatRequestAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, action }: { requestId: number; action: RequestAction }) => {
      if (action === "approve") await apiClient.post(API_ENDPOINTS.CHAT.REQUEST_APPROVE(requestId));
      else if (action === "reject") await apiClient.post(API_ENDPOINTS.CHAT.REQUEST_REJECT(requestId));
      else await apiClient.delete(API_ENDPOINTS.CHAT.REQUEST_CANCEL(requestId));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: chatKeys.all }),
  });
};
