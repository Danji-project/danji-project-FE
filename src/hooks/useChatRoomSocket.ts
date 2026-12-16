import { useEffect, useRef, useSyncExternalStore } from "react";
import { chatSocket, type ChatSocketEvent } from "@/api/chatSocket";

// 채팅방 화면에서 실시간 연결. 화면에 있는 동안 구독하고, 떠나도 채팅방 참여는 유지된다
export const useChatRoomSocket = (roomId: number, onEvent: (event: ChatSocketEvent) => void) => {
  const status = useSyncExternalStore(chatSocket.subscribeStatus, chatSocket.getStatus);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  });

  useEffect(() => {
    if (!(roomId > 0)) return;
    return chatSocket.enter(roomId, (event) => onEventRef.current(event));
  }, [roomId]);

  return {
    status,
    send: (message: string) => chatSocket.send(roomId, message),
    leave: () => chatSocket.leave(roomId),
  };
};
