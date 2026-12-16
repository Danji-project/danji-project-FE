import { Fragment } from "react";
import Avatar from "@/components/community/Avatar";
import type { ChatMessage } from "@/hooks/useChat";
import { cx } from "@/utils/cx";
import { formatChatDate, formatChatTime } from "@/utils/date";
import styles from "./MessageList.module.scss";

export type RoomItem =
  | { kind: "message"; message: ChatMessage }
  | { kind: "notice"; id: string; text: string };

interface MessageListProps {
  items: RoomItem[];
  isMine: (message: ChatMessage) => boolean;
}

const dayOf = (value: string) => value.slice(0, 10);

// 말풍선 목록. 날짜가 바뀌면 구분선, 같은 사람이 이어서 보내면 이름·사진 생략
const MessageList = ({ items, isMine }: MessageListProps) => (
  <ol className={styles["message-list"]} aria-live="polite">
    {items.map((item, index) => {
      if (item.kind === "notice") {
        return (
          <li key={item.id} className={styles["message-list__notice"]}>
            {item.text}
          </li>
        );
      }

      const { message } = item;
      const prev = items[index - 1];
      const prevMessage = prev?.kind === "message" ? prev.message : null;
      const newDay = !prevMessage || dayOf(prevMessage.createdAt) !== dayOf(message.createdAt);
      const mine = isMine(message);
      const continued = !newDay && prevMessage?.sender.id === message.sender.id;

      return (
        <Fragment key={message.id}>
          {newDay && (
            <li className={styles["message-list__date"]}>
              <time dateTime={dayOf(message.createdAt)}>{formatChatDate(message.createdAt)}</time>
            </li>
          )}
          <li
            className={cx(
              styles["message-list__row"],
              mine && styles["message-list__row--mine"],
              continued && styles["message-list__row--continued"]
            )}
          >
            {!mine && (
              <span className={styles["message-list__avatar"]}>
                {!continued && <Avatar src={message.sender.profileUrl} size={32} />}
              </span>
            )}
            <div className={styles["message-list__content"]}>
              {!mine && !continued && (
                <span className={styles["message-list__name"]}>{message.sender.nickname}</span>
              )}
              <div className={styles["message-list__bubble-row"]}>
                <p className={styles["message-list__bubble"]}>
                  {message.imageUrl && <img src={message.imageUrl} alt="" />}
                  {message.message}
                </p>
                <time className={styles["message-list__time"]} dateTime={message.createdAt}>
                  {formatChatTime(message.createdAt)}
                </time>
              </div>
            </div>
          </li>
        </Fragment>
      );
    })}
  </ol>
);

export default MessageList;
