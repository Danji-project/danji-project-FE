import { Link } from "react-router";
import ResultView from "@/components/common/result-view/ResultView";
import Avatar from "@/components/community/Avatar";
import { useChatRooms, type ChatRoomType } from "@/hooks/useChat";
import { getErrorMessage } from "@/utils/apiError";
import { formatChatListTime } from "@/utils/date";
import styles from "./ChatHome.module.scss";

// 채팅방 목록. 서버가 방 이름을 주지 않아 마지막으로 말한 사람을 보여 준다
const ChatRoomList = ({ type }: { type: ChatRoomType }) => {
  const { data: rooms, error, isPending, isError } = useChatRooms(type);

  if (isPending) return <p className={styles["chat-home__status"]}>불러오는 중…</p>;
  if (isError) {
    return (
      <ResultView tone="error" title="채팅 목록을 불러오지 못했어요" description={getErrorMessage(error)} />
    );
  }
  if (rooms.length === 0) {
    return (
      <ResultView
        tone="error"
        title="아직 채팅방이 없어요"
        description={
          type === "direct"
            ? "커뮤니티에서 이웃에게 대화를 요청해 보세요."
            : "단지 정보에서 단지 채팅에 참여해 보세요."
        }
      />
    );
  }

  return (
    <ul className={styles["chat-home__list"]}>
      {rooms.map((room) => (
        <li key={room.chatroomId}>
          <Link to={`/chatting/room/${room.chatroomId}`} className={styles["chat-home__item"]}>
            <Avatar src={room.memberInformation.profileUrl} size={40} />
            <div className={styles["chat-home__item-text"]}>
              <strong>{room.memberInformation.nickname}</strong>
              <p>{room.chatMessage}</p>
            </div>
            <time className={styles["chat-home__time"]} dateTime={room.messageCreatedAt}>
              {formatChatListTime(room.messageCreatedAt)}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default ChatRoomList;
