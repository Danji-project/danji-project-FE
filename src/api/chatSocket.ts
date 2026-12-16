import { Client, type IMessage, type StompSubscription } from "@stomp/stompjs";
import type { ApiResponse } from "@/api/types";
import type { ChatMessage } from "@/hooks/useChat";
import { apiClient } from "./client";
import { API_ENDPOINTS } from "./endpoints";

// 채팅 STOMP 연결 (앱 전체에서 하나).
//
// 서버 동작 (danji-project-BE ChatStompController·StompEventHandler):
// - 연결: POST /api/ws/token 으로 받은 3분짜리 토큰을 ?token= 에 붙여 /api/ws/chat 에 접속
// - /topic/chat/{roomId} 구독 = 채팅방 참여 (처음이면 "OO 사용자가 입장했습니다." 문자열 방송)
// - 구독 취소(UNSUBSCRIBE) = 채팅방 나가기. 그래서 화면을 떠날 때는 구독을 풀지 않고,
//   '나가기'에서만 leave()로 구독을 취소한다. 연결 종료(DISCONNECT)는 나가기가 아니다
// - 메시지 보내기: /pub/chat/{roomId} 에 { message }
//
// Vercel rewrite는 WebSocket을 넘기지 못하므로 API_URL로 직접 접속한다 (서버 허용 Origin "*")

export type ChatSocketEvent =
  | { type: "message"; message: ChatMessage }
  | { type: "notice"; text: string };

export type ChatSocketStatus = "idle" | "connecting" | "connected" | "error";

type Listener = (event: ChatSocketEvent) => void;

const RECONNECT_DELAY_MS = 3000;
/** 마지막 화면이 떠난 뒤 이만큼 지나면 연결을 닫는다 (StrictMode 재마운트·화면 전환 대비) */
const IDLE_DISCONNECT_MS = 1000;

const socketUrl = (token: string) => {
  const url = new URL(import.meta.env.API_URL);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/api/ws/chat";
  url.search = `token=${encodeURIComponent(token)}`;
  return url.toString();
};

const parseFrame = (frame: IMessage): ChatSocketEvent => {
  try {
    const data: unknown = JSON.parse(frame.body);
    if (typeof data === "object" && data !== null && "sender" in data) {
      return { type: "message", message: data as ChatMessage };
    }
    return { type: "notice", text: String(data) };
  } catch {
    return { type: "notice", text: frame.body };
  }
};

class ChatSocket {
  private client: Client;
  private listeners = new Map<number, Set<Listener>>();
  private subscriptions = new Map<number, StompSubscription>();
  private statusListeners = new Set<() => void>();
  private status: ChatSocketStatus = "idle";
  private idleTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.client = new Client({
      reconnectDelay: RECONNECT_DELAY_MS,
      // 접속(재접속 포함)마다 새 토큰. 실패하면(로그아웃 등) 재시도하지 않는다
      beforeConnect: async (client) => {
        try {
          const res = await apiClient.post<ApiResponse<string>>(API_ENDPOINTS.CHAT.WS_TOKEN);
          client.brokerURL = socketUrl(res.data.data);
        } catch {
          this.setStatus("error");
          await client.deactivate();
        }
      },
      onConnect: () => {
        this.subscriptions.clear();
        this.listeners.forEach((_, roomId) => this.subscribeRoom(roomId));
        this.setStatus("connected");
      },
      onWebSocketClose: () => {
        this.subscriptions.clear();
        if (this.client.active) this.setStatus("connecting");
      },
      onStompError: () => this.setStatus("error"),
    });
  }

  // useSyncExternalStore용
  getStatus = () => this.status;
  subscribeStatus = (callback: () => void) => {
    this.statusListeners.add(callback);
    return () => this.statusListeners.delete(callback);
  };

  private setStatus(status: ChatSocketStatus) {
    if (this.status === status) return;
    this.status = status;
    this.statusListeners.forEach((callback) => callback());
  }

  private subscribeRoom(roomId: number) {
    if (this.subscriptions.has(roomId) || !this.client.connected) return;
    const subscription = this.client.subscribe(`/topic/chat/${roomId}`, (frame) => {
      const event = parseFrame(frame);
      this.listeners.get(roomId)?.forEach((listener) => listener(event));
    });
    this.subscriptions.set(roomId, subscription);
  }

  /** 채팅방 화면 진입: 구독(=참여)하고 메시지를 받는다. 반환 함수는 화면을 떠날 때 (나가기 아님) */
  enter(roomId: number, listener: Listener) {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }

    const roomListeners = this.listeners.get(roomId) ?? new Set();
    roomListeners.add(listener);
    this.listeners.set(roomId, roomListeners);

    if (this.client.connected) {
      this.subscribeRoom(roomId);
    } else if (!this.client.active) {
      this.setStatus("connecting");
      this.client.activate();
    }

    return () => {
      roomListeners.delete(listener);
      if (roomListeners.size === 0) this.listeners.delete(roomId);
      if (this.listeners.size === 0) {
        this.idleTimer = setTimeout(() => this.disconnect(), IDLE_DISCONNECT_MS);
      }
    };
  }

  /** 메시지 보내기. 연결 전이면 false */
  send(roomId: number, message: string) {
    if (!this.client.connected) return false;
    this.client.publish({
      destination: `/pub/chat/${roomId}`,
      body: JSON.stringify({ message }),
    });
    return true;
  }

  /** 채팅방 나가기 (구독 취소 → 서버가 참여 정보를 지운다). 연결 전이면 false */
  leave(roomId: number) {
    const subscription = this.subscriptions.get(roomId);
    if (!subscription || !this.client.connected) return false;
    subscription.unsubscribe();
    this.subscriptions.delete(roomId);
    this.listeners.delete(roomId);
    return true;
  }

  /** 연결 종료 (구독은 풀지 않으므로 채팅방 참여는 유지) */
  disconnect() {
    this.subscriptions.clear();
    this.setStatus("idle");
    void this.client.deactivate();
  }
}

export const chatSocket = new ChatSocket();
