import { useState } from "react";
import Popup from "@/components/common/popup/Popup";
import { CHAT_REQUEST_MAX_LENGTH, useSendChatRequest } from "@/hooks/useChatRequest";
import { getErrorMessage } from "@/utils/apiError";
import Avatar from "./Avatar";
import styles from "./UserProfilePopup.module.scss";

export interface ProfileTarget {
  memberId: number;
  nickname: string;
  profileUrl?: string | null;
}

interface UserProfilePopupProps {
  target: ProfileTarget | null;
  onClose: () => void;
}

type Step = "profile" | "sent" | "error";

// Figma `유저프로필 클릭`: 닉네임 + 대화 요청
const UserProfilePopup = ({ target, onClose }: UserProfilePopupProps) => {
  const [step, setStep] = useState<Step>("profile");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const sendRequest = useSendChatRequest();

  const close = () => {
    setStep("profile");
    setMessage("");
    onClose();
  };

  if (!target) return null;

  if (step !== "profile") {
    return (
      <Popup
        open
        title={step === "sent" ? "대화 요청을 보냈어요" : "대화 요청을 보내지 못했어요"}
        onConfirm={close}
      >
        {step === "sent"
          ? `${target.nickname}님이 수락하면 채팅방이 열려요.`
          : errorMessage}
      </Popup>
    );
  }

  const send = () => {
    sendRequest.mutate(
      { receiverId: target.memberId, message: message.trim() },
      {
        onSuccess: () => setStep("sent"),
        onError: (error) => {
          setErrorMessage(getErrorMessage(error));
          setStep("error");
        },
      }
    );
  };

  return (
    <Popup
      open
      title={`${target.nickname}님`}
      cancelText="닫기"
      confirmText="대화 요청"
      onConfirm={send}
      onClose={close}
      confirmDisabled={sendRequest.isPending}
    >
      <div className={styles["user-profile"]}>
        <Avatar src={target.profileUrl} size={64} />
        <label className={styles["user-profile__label"]}>
          함께 보낼 메시지 (선택)
          <textarea
            className={styles["user-profile__message"]}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={CHAT_REQUEST_MAX_LENGTH}
            rows={3}
            placeholder="안녕하세요! 대화 나누고 싶어요."
          />
        </label>
      </div>
    </Popup>
  );
};

export default UserProfilePopup;
