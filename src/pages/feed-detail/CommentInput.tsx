import { useState, type FormEvent } from "react";
import { IoClose, IoSend } from "react-icons/io5";
import { findForbiddenWords } from "@/utils/forbiddenWords";
import styles from "./CommentInput.module.scss";

const COMMENT_MAX_LENGTH = 500;

interface CommentInputProps {
  /** 답글 대상 닉네임. 있으면 대댓글 */
  replyTo: string | null;
  onCancelReply: () => void;
  onSubmit: (contents: string, done: () => void) => void;
  pending: boolean;
}

// 상세 하단 고정 댓글 입력창
const CommentInput = ({ replyTo, onCancelReply, onSubmit, pending }: CommentInputProps) => {
  const [contents, setContents] = useState("");
  const trimmed = contents.trim();
  const forbidden = findForbiddenWords(trimmed);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!trimmed || forbidden.length > 0 || pending) return;
    onSubmit(trimmed, () => setContents(""));
  };

  return (
    <form className={styles["comment-input"]} onSubmit={handleSubmit}>
      {replyTo && (
        <p className={styles["comment-input__reply"]}>
          {replyTo}님에게 답글 남기는 중
          <button type="button" onClick={onCancelReply} aria-label="답글 취소">
            <IoClose />
          </button>
        </p>
      )}
      {forbidden.length > 0 && (
        <p className={styles["comment-input__warning"]} role="alert">
          사용할 수 없는 단어가 있어요: {forbidden.join(", ")}
        </p>
      )}
      <div className={styles["comment-input__row"]}>
        <input
          className={styles["comment-input__field"]}
          value={contents}
          onChange={(e) => setContents(e.target.value)}
          maxLength={COMMENT_MAX_LENGTH}
          placeholder={replyTo ? "답글을 입력해 주세요" : "댓글을 입력해 주세요"}
          aria-label="댓글"
          enterKeyHint="send"
        />
        <button
          type="submit"
          className={styles["comment-input__submit"]}
          disabled={!trimmed || forbidden.length > 0 || pending}
          aria-label="댓글 등록"
        >
          <IoSend />
        </button>
      </div>
    </form>
  );
};

export default CommentInput;
