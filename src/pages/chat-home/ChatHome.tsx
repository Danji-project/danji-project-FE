import { useSearchParams } from "react-router";
import Tabs, { type TabItem } from "@/components/common/tabs/Tabs";
import Tag from "@/components/common/tag/Tag";
import type { ChatRequestBox, ChatRoomType } from "@/hooks/useChat";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import ChatRequestList from "./ChatRequestList";
import ChatRoomList from "./ChatRoomList";
import styles from "./ChatHome.module.scss";

type ChatTab = "rooms" | "requests";

const TABS: TabItem<ChatTab>[] = [
  { value: "rooms", label: "채팅" },
  { value: "requests", label: "대화 요청" },
];

const ROOM_TYPES: { value: ChatRoomType; label: string }[] = [
  { value: "direct", label: "1:1 채팅" },
  { value: "group", label: "단체 채팅" },
];

const REQUEST_BOXES: { value: ChatRequestBox; label: string }[] = [
  { value: "received", label: "받은 요청" },
  { value: "sent", label: "보낸 요청" },
];

// Figma `채팅 - 진입`, `받은요청`, `보낸요청`. 탭·필터는 주소(?tab=&filter=)에 둔다
const ChatHome = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: ChatTab = searchParams.get("tab") === "requests" ? "requests" : "rooms";
  const filter = searchParams.get("filter");
  const roomType: ChatRoomType = filter === "group" ? "group" : "direct";
  const requestBox: ChatRequestBox = filter === "sent" ? "sent" : "received";

  const update = (next: { tab?: ChatTab; filter?: string }) =>
    setSearchParams(
      { tab: next.tab ?? tab, ...(next.filter ? { filter: next.filter } : {}) },
      { replace: true }
    );

  return (
    <PageLayout padded={false} header={<Header title="채팅" />}>
      <Tabs items={TABS} value={tab} onChange={(next) => update({ tab: next })} sticky aria-label="채팅 메뉴" />

      <div className={styles["chat-home__filters"]}>
        {tab === "rooms"
          ? ROOM_TYPES.map((item) => (
              <Tag
                key={item.value}
                selected={roomType === item.value}
                onClick={() => update({ filter: item.value })}
              >
                {item.label}
              </Tag>
            ))
          : REQUEST_BOXES.map((item) => (
              <Tag
                key={item.value}
                selected={requestBox === item.value}
                onClick={() => update({ filter: item.value })}
              >
                {item.label}
              </Tag>
            ))}
      </div>

      <div className={styles["chat-home__body"]}>
        {tab === "rooms" ? <ChatRoomList type={roomType} /> : <ChatRequestList box={requestBox} />}
      </div>
    </PageLayout>
  );
};

export default ChatHome;
