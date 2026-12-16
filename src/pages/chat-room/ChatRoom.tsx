import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { IoMenu, IoSend } from "react-icons/io5";
import { useNavigate, useParams } from "react-router";
import type { ChatSocketEvent } from "@/api/chatSocket";
import { HttpStatus } from "@/api/types";
import BottomSheet from "@/components/common/bottom-sheet/BottomSheet";
import Button from "@/components/common/button/Button";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import Avatar from "@/components/community/Avatar";
import { chatKeys, useChatRoomDetail, type ChatMessage } from "@/hooks/useChat";
import { useChatRoomSocket } from "@/hooks/useChatRoomSocket";
import { useMyInfo } from "@/hooks/useMyInfo";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import MessageList, { type RoomItem } from "./MessageList";
import styles from "./ChatRoom.module.scss";

const MESSAGE_MAX_LENGTH = 500;

// Figma `1:1 채팅방`, `단체 채팅방`. 들어오면 구독(=참여)하고 지난 메시지를 받는다
const ChatRoom = () => {
  const roomId = Number(useParams().roomId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: me } = useMyInfo(true);

  const [live, setLive] = useState<RoomItem[]>([]);
  const [input, setInput] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const noticeSeq = useRef(0);

  const handleEvent = (event: ChatSocketEvent) => {
    setLive((prev) =>
      event.type === "message"
        ? [...prev, { kind: "message", message: event.message }]
        : [...prev, { kind: "notice", id: `notice-${++noticeSeq.current}`, text: event.text }]
    );
  };

  const { status, send, leave } = useChatRoomSocket(roomId, handleEvent);
  // 구독(참여) 요청이 나간 뒤에 조회해야 처음 들어온 방도 403이 나지 않는다
  const detail = useChatRoomDetail(roomId, status === "connected");

  // 지난 메시지(최신순) + 실시간 메시지. 겹치면 id로 한 번만
  const history: RoomItem[] = [...(detail.data?.chatMessageResponses ?? [])]
    .reverse()
    .map((message) => ({ kind: "message", message }));
  const seen = new Set<string>();
  const items = [...history, ...live].filter((item) => {
    if (item.kind === "notice") return true;
    if (seen.has(item.message.id)) return false;
    seen.add(item.message.id);
    return true;
  });

  // 새 메시지가 오면 맨 아래로
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [items.length]);

  // 서버가 내 회원 id를 주지 않아 닉네임으로 내 메시지를 구분한다
  const isMine = (message: ChatMessage) => !!me && message.sender.nickname === me.nickname;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    if (send(text)) setInput("");
    else setNotice("연결 중이에요. 잠시 후 다시 보내 주세요.");
  };

  const handleLeave = () => {
    setConfirmLeave(false);
    if (!leave()) {
      setNotice("연결 중이라 나갈 수 없어요. 잠시 후 다시 시도해 주세요.");
      return;
    }
    queryClient.invalidateQueries({ queryKey: chatKeys.all });
    navigate("/chatting", { replace: true });
  };

  const roomName = detail.data?.chatroomName ?? "채팅";
  const memberCount = detail.data?.memberCount;

  const header = (
    <Header
      title={memberCount ? `${roomName} ${memberCount}` : roomName}
      onBack={() => navigate("/chatting")}
      right={
        detail.data && (
          <button
            type="button"
            className={styles["chat-room__menu-button"]}
            onClick={() => setMenuOpen(true)}
            aria-label="채팅방 메뉴"
            aria-haspopup="dialog"
          >
            <IoMenu />
          </button>
        )
      }
    />
  );

  if (detail.isError || status === "error") {
    const forbidden = getErrorStatus(detail.error) === HttpStatus.FORBIDDEN;
    return (
      <PageLayout header={header}>
        <ResultView
          tone="error"
          title={status === "error" ? "채팅 서버에 연결하지 못했어요" : "채팅방을 열지 못했어요"}
          description={
            status === "error"
              ? "잠시 후 다시 시도해 주세요."
              : forbidden
                ? "참여하지 않은 채팅방이에요."
                : getErrorMessage(detail.error)
          }
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      padded={false}
      header={header}
      footer={
        <form className={styles["chat-room__input"]} onSubmit={submit}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder={status === "connected" ? "메시지를 입력해 주세요" : "연결 중…"}
            aria-label="메시지"
            enterKeyHint="send"
          />
          <button
            type="submit"
            disabled={!input.trim() || status !== "connected"}
            aria-label="보내기"
          >
            <IoSend />
          </button>
        </form>
      }
    >
      {detail.isPending ? (
        <p className={styles["chat-room__status"]}>
          {status === "connected" ? "메시지를 불러오는 중…" : "채팅 서버에 연결하는 중…"}
        </p>
      ) : items.length === 0 ? (
        <p className={styles["chat-room__status"]}>첫 메시지를 보내 보세요.</p>
      ) : (
        <MessageList items={items} isMine={isMine} />
      )}
      <div ref={bottomRef} />

      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title={`대화 상대 ${memberCount ?? ""}`}>
        <ul className={styles["chat-room__members"]}>
          {detail.data?.memberInformationList.map((member) => (
            <li key={member.id}>
              <Avatar src={member.profileUrl} size={32} />
              {member.nickname}
            </li>
          ))}
        </ul>
        <Button
          variant="outline"
          className={styles["chat-room__leave"]}
          onClick={() => {
            setMenuOpen(false);
            setConfirmLeave(true);
          }}
        >
          채팅방 나가기
        </Button>
      </BottomSheet>

      <Popup
        open={confirmLeave}
        title="채팅방을 나갈까요?"
        cancelText="취소"
        confirmText="나가기"
        onClose={() => setConfirmLeave(false)}
        onConfirm={handleLeave}
      >
        나가면 채팅 목록에서 사라져요.
      </Popup>

      <Popup open={notice !== null} title={notice ?? ""} onConfirm={() => setNotice(null)} />
    </PageLayout>
  );
};

export default ChatRoom;
