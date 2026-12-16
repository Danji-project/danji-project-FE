import { useState } from "react";
import Badge from "@/components/common/badge/Badge";
import Button from "@/components/common/button/Button";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import Avatar from "@/components/community/Avatar";
import {
  useChatRequestAction,
  useChatRequests,
  type ChatRequestBox,
  type ChatRequestStatus,
} from "@/hooks/useChat";
import { getErrorMessage } from "@/utils/apiError";
import { formatRelativeTime } from "@/utils/date";
import styles from "./ChatHome.module.scss";

const STATUS_BADGE: Record<Exclude<ChatRequestStatus, "PENDING">, { label: string; tone: "green" | "gray" }> = {
  APPROVED: { label: "수락됨", tone: "green" },
  REJECTED: { label: "거절됨", tone: "gray" },
};

// Figma `채팅 - 받은요청`, `보낸요청`
const ChatRequestList = ({ box }: { box: ChatRequestBox }) => {
  const { data: requests, error, isPending, isError } = useChatRequests(box);
  const action = useChatRequestAction();
  const [notice, setNotice] = useState<string | null>(null);

  if (isPending) return <p className={styles["chat-home__status"]}>불러오는 중…</p>;
  if (isError) {
    return (
      <ResultView tone="error" title="요청을 불러오지 못했어요" description={getErrorMessage(error)} />
    );
  }
  if (requests.length === 0) {
    return (
      <ResultView
        tone="error"
        title={box === "received" ? "받은 대화 요청이 없어요" : "보낸 대화 요청이 없어요"}
      />
    );
  }

  const run = (requestId: number, kind: "approve" | "reject" | "cancel", done: string) =>
    action.mutate(
      { requestId, action: kind },
      { onSuccess: () => setNotice(done), onError: (e) => setNotice(getErrorMessage(e)) }
    );

  return (
    <>
      <ul className={styles["chat-home__list"]}>
        {requests.map((request) => (
          <li key={request.requestId} className={styles["chat-home__request"]}>
            <div className={styles["chat-home__item"]}>
              <Avatar src={request.memberInformation.profileUrl} size={40} />
              <div className={styles["chat-home__item-text"]}>
                <strong>{request.memberInformation.nickname}</strong>
                <p>{request.message || "대화를 요청했어요."}</p>
              </div>
              {request.status === "PENDING" ? (
                <time className={styles["chat-home__time"]} dateTime={request.createdAt}>
                  {formatRelativeTime(request.createdAt)}
                </time>
              ) : (
                <Badge tone={STATUS_BADGE[request.status].tone}>
                  {STATUS_BADGE[request.status].label}
                </Badge>
              )}
            </div>
            {request.status === "PENDING" && (
              <div className={styles["chat-home__request-actions"]}>
                {box === "received" ? (
                  <>
                    <Button
                      size="m"
                      variant="outline"
                      disabled={action.isPending}
                      onClick={() => run(request.requestId, "reject", "요청을 거절했어요.")}
                    >
                      거절
                    </Button>
                    <Button
                      size="m"
                      disabled={action.isPending}
                      onClick={() =>
                        run(request.requestId, "approve", "요청을 수락했어요. 채팅 목록에서 대화를 시작해 보세요.")
                      }
                    >
                      수락
                    </Button>
                  </>
                ) : (
                  <Button
                    size="m"
                    variant="outline"
                    disabled={action.isPending}
                    onClick={() => run(request.requestId, "cancel", "요청을 취소했어요.")}
                  >
                    요청 취소
                  </Button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      <Popup open={notice !== null} title={notice ?? ""} onConfirm={() => setNotice(null)} />
    </>
  );
};

export default ChatRequestList;
