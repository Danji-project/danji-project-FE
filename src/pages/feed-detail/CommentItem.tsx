import type { FeedComment } from "@/hooks/useComments";
import Avatar from "@/components/community/Avatar";
import type { ProfileTarget } from "@/components/community/UserProfilePopup";
import { cx } from "@/utils/cx";
import { formatRelativeTime } from "@/utils/date";
import styles from "./CommentItem.module.scss";

interface CommentItemProps {
  comment: FeedComment;
  /** 대댓글이면 들여쓰고 답글 버튼을 숨긴다 */
  isReply?: boolean;
  onReply: (comment: FeedComment) => void;
  onDelete: (comment: FeedComment) => void;
  onProfile: (target: ProfileTarget) => void;
}

const CommentItem = ({ comment, isReply = false, onReply, onDelete, onProfile }: CommentItemProps) => {
  const writer = comment.commentMemberResponseDto;

  return (
    <li className={cx(styles["comment"], isReply && styles["comment--reply"])}>
      <div className={styles["comment__body"]}>
        <button
          type="button"
          className={styles["comment__writer"]}
          onClick={() =>
            !comment.isAuthor &&
            onProfile({ memberId: writer.memberId, nickname: writer.nickname, profileUrl: writer.fileId })
          }
          disabled={comment.isAuthor}
          aria-label={`${writer.nickname} 프로필`}
        >
          <Avatar src={writer.fileId} size={32} />
        </button>
        <div className={styles["comment__main"]}>
          <p className={styles["comment__meta"]}>
            <strong>{writer.nickname}</strong>
            <time dateTime={comment.createdAt}>{formatRelativeTime(comment.createdAt)}</time>
          </p>
          <p className={styles["comment__contents"]}>{comment.contents}</p>
          <div className={styles["comment__actions"]}>
            {!isReply && (
              <button type="button" onClick={() => onReply(comment)}>
                답글 달기
              </button>
            )}
            {comment.isAuthor && (
              <button type="button" onClick={() => onDelete(comment)}>
                삭제
              </button>
            )}
          </div>
        </div>
      </div>
      {!!comment.childrenCommentDto?.length && (
        <ul>
          {comment.childrenCommentDto.map((child) => (
            <CommentItem
              key={child.commentId}
              comment={child}
              isReply
              onReply={onReply}
              onDelete={onDelete}
              onProfile={onProfile}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

export default CommentItem;
