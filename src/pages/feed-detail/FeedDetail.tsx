import { useEffect, useRef, useState } from "react";
import {
  IoBookmark,
  IoBookmarkOutline,
  IoChatbubbleOutline,
  IoEllipsisVertical,
  IoHeart,
  IoHeartOutline,
} from "react-icons/io5";
import { useNavigate, useParams } from "react-router";
import { HttpStatus } from "@/api/types";
import BottomSheet from "@/components/common/bottom-sheet/BottomSheet";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import Avatar from "@/components/community/Avatar";
import UserProfilePopup, { type ProfileTarget } from "@/components/community/UserProfilePopup";
import { useComments, useCreateComment, useDeleteComment, type FeedComment } from "@/hooks/useComments";
import {
  useDeleteFeed,
  useFeedDetail,
  useIncreaseFeedView,
  useToggleFeedBookmark,
  useToggleFeedReaction,
} from "@/hooks/useFeeds";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import { cx } from "@/utils/cx";
import { formatDateTime } from "@/utils/date";
import { communityPath, feedEditPath } from "@/utils/feedPath";
import CommentInput from "./CommentInput";
import CommentItem from "./CommentItem";
import styles from "./FeedDetail.module.scss";

// Figma `커뮤니티 상세`, `더보기(타인글)`, `유저프로필 클릭`
const FeedDetail = () => {
  const params = useParams();
  const apartmentId = Number(params.apartmentId);
  const feedId = Number(params.feedId);
  const navigate = useNavigate();

  const { data: feed, error, isPending, isError } = useFeedDetail(feedId);
  const comments = useComments(feedId);
  const increaseView = useIncreaseFeedView();
  const toggleReaction = useToggleFeedReaction();
  const toggleBookmark = useToggleFeedBookmark();
  const deleteFeed = useDeleteFeed();
  const createComment = useCreateComment(feedId);
  const deleteComment = useDeleteComment(feedId);

  const [moreOpen, setMoreOpen] = useState(false);
  const [confirmDeleteFeed, setConfirmDeleteFeed] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<FeedComment | null>(null);
  const [replyTo, setReplyTo] = useState<FeedComment | null>(null);
  const [profile, setProfile] = useState<ProfileTarget | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // 조회수는 화면에 들어올 때 한 번 (StrictMode 중복 실행 방지)
  const viewedRef = useRef<number | null>(null);
  const { mutate: increase } = increaseView;
  useEffect(() => {
    if (feedId > 0 && viewedRef.current !== feedId) {
      viewedRef.current = feedId;
      increase(feedId);
    }
  }, [feedId, increase]);

  // 단지를 모르는 주소(/feeds/:id)로 들어왔으면 이전 화면으로
  const backToList = () => {
    const list = communityPath(apartmentId);
    if (list) navigate(list, { replace: true });
    else navigate(-1);
  };

  const header = (
    <Header
      title="커뮤니티"
      right={
        feed && (
          <button
            type="button"
            className={styles["feed-detail__more"]}
            onClick={() => setMoreOpen(true)}
            aria-label="더보기"
            aria-haspopup="dialog"
          >
            <IoEllipsisVertical />
          </button>
        )
      }
    />
  );

  if (isPending || isError) {
    const notFound = getErrorStatus(error) === HttpStatus.NOT_FOUND;
    return (
      <PageLayout header={header}>
        {isError && (
          <ResultView
            tone="error"
            title={notFound ? "삭제되었거나 없는 글이에요" : "글을 불러오지 못했어요"}
            description={notFound ? undefined : getErrorMessage(error)}
          />
        )}
      </PageLayout>
    );
  }

  const writer = feed.feedMemberResponseDto;
  const commentList = comments.data?.pages.flatMap((page) => page.content) ?? [];

  const submitComment = (contents: string, done: () => void) => {
    createComment.mutate(
      { contents, parentId: replyTo?.commentId },
      {
        onSuccess: () => {
          done();
          setReplyTo(null);
        },
        onError: (e) => setNotice(getErrorMessage(e)),
      }
    );
  };

  return (
    <PageLayout
      padded={false}
      header={header}
      footer={
        <CommentInput
          replyTo={replyTo?.commentMemberResponseDto.nickname ?? null}
          onCancelReply={() => setReplyTo(null)}
          onSubmit={submitComment}
          pending={createComment.isPending}
        />
      }
    >
      <article className={styles["feed-detail"]}>
        <div className={styles["feed-detail__writer"]}>
          <button
            type="button"
            className={styles["feed-detail__writer-button"]}
            onClick={() =>
              !feed.isAuthor && setProfile({ memberId: writer.memberId, nickname: writer.nickname })
            }
            disabled={feed.isAuthor}
          >
            <Avatar size={40} />
            <span className={styles["feed-detail__writer-text"]}>
              <strong>{writer.nickname}</strong>
              <span>
                <time dateTime={feed.createdAt}>{formatDateTime(feed.createdAt)}</time> · 조회{" "}
                {feed.viewCount.toLocaleString()}
              </span>
            </span>
          </button>
        </div>

        <h2 className={styles["feed-detail__title"]}>{feed.title}</h2>
        <p className={styles["feed-detail__contents"]}>{feed.contents}</p>

        {feed.s3ObjectResponseDtoList.length > 0 && (
          <ul className={styles["feed-detail__images"]}>
            {feed.s3ObjectResponseDtoList.map((file) => (
              <li key={file.fullUrl}>
                <img src={file.fullUrl} alt="" loading="lazy" />
              </li>
            ))}
          </ul>
        )}

        <div className={styles["feed-detail__actions"]}>
          <button
            type="button"
            className={cx(
              styles["feed-detail__action"],
              feed.isReacted && styles["feed-detail__action--liked"]
            )}
            aria-pressed={feed.isReacted}
            onClick={() => toggleReaction.mutate({ feedId, on: !feed.isReacted })}
          >
            {feed.isReacted ? <IoHeart aria-hidden="true" /> : <IoHeartOutline aria-hidden="true" />}
            좋아요 {feed.reactionCount}
          </button>
          <button
            type="button"
            className={cx(
              styles["feed-detail__action"],
              feed.isBookmarked && styles["feed-detail__action--scrapped"]
            )}
            aria-pressed={feed.isBookmarked}
            onClick={() => toggleBookmark.mutate({ feedId, on: !feed.isBookmarked })}
          >
            {feed.isBookmarked ? (
              <IoBookmark aria-hidden="true" />
            ) : (
              <IoBookmarkOutline aria-hidden="true" />
            )}
            스크랩 {feed.bookmarkCount}
          </button>
          <span className={styles["feed-detail__action"]}>
            <IoChatbubbleOutline aria-hidden="true" />
            댓글 {feed.commentCount}
          </span>
        </div>
      </article>

      <section className={styles["feed-detail__comments"]} aria-label="댓글">
        {comments.isError ? (
          <p className={styles["feed-detail__empty"]}>{getErrorMessage(comments.error)}</p>
        ) : commentList.length === 0 && !comments.isPending ? (
          <p className={styles["feed-detail__empty"]}>첫 댓글을 남겨 보세요.</p>
        ) : (
          <ul>
            {commentList.map((comment) => (
              <CommentItem
                key={comment.commentId}
                comment={comment}
                onReply={setReplyTo}
                onDelete={setCommentToDelete}
                onProfile={setProfile}
              />
            ))}
          </ul>
        )}
        {comments.hasNextPage && (
          <button
            type="button"
            className={styles["feed-detail__more-comments"]}
            onClick={() => comments.fetchNextPage()}
            disabled={comments.isFetchingNextPage}
          >
            댓글 더 보기
          </button>
        )}
      </section>

      <BottomSheet open={moreOpen} onClose={() => setMoreOpen(false)}>
        <ul className={styles["feed-detail__menu"]}>
          {feed.isAuthor ? (
            <>
              <li>
                <button
                  type="button"
                  onClick={() => navigate(feedEditPath(feedId, apartmentId))}
                >
                  수정하기
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={styles["feed-detail__menu-danger"]}
                  onClick={() => {
                    setMoreOpen(false);
                    setConfirmDeleteFeed(true);
                  }}
                >
                  삭제하기
                </button>
              </li>
            </>
          ) : (
            <li>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setProfile({ memberId: writer.memberId, nickname: writer.nickname });
                }}
              >
                {writer.nickname}님에게 대화 요청하기
              </button>
            </li>
          )}
        </ul>
      </BottomSheet>

      <Popup
        open={confirmDeleteFeed}
        title="글을 삭제할까요?"
        cancelText="취소"
        confirmText="삭제"
        confirmDisabled={deleteFeed.isPending}
        onClose={() => setConfirmDeleteFeed(false)}
        onConfirm={() =>
          deleteFeed.mutate(feedId, {
            onSuccess: backToList,
            onError: (e) => {
              setConfirmDeleteFeed(false);
              setNotice(getErrorMessage(e));
            },
          })
        }
      >
        삭제한 글은 되돌릴 수 없어요.
      </Popup>

      <Popup
        open={commentToDelete !== null}
        title="댓글을 삭제할까요?"
        cancelText="취소"
        confirmText="삭제"
        confirmDisabled={deleteComment.isPending}
        onClose={() => setCommentToDelete(null)}
        onConfirm={() =>
          commentToDelete &&
          deleteComment.mutate(commentToDelete.commentId, {
            onSettled: () => setCommentToDelete(null),
            onError: (e) => setNotice(getErrorMessage(e)),
          })
        }
      />

      <Popup open={notice !== null} title="요청을 처리하지 못했어요" onConfirm={() => setNotice(null)}>
        {notice}
      </Popup>

      <UserProfilePopup target={profile} onClose={() => setProfile(null)} />
    </PageLayout>
  );
};

export default FeedDetail;
