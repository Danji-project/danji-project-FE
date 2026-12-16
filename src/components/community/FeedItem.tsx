import { IoChatbubbleOutline, IoEyeOutline, IoHeart, IoHeartOutline } from "react-icons/io5";
import { Link } from "react-router";
import type { FeedItemData } from "@/hooks/useFeeds";
import { formatRelativeTime } from "@/utils/date";
import styles from "./FeedItem.module.scss";

interface FeedItemProps {
  feed: FeedItemData;
  to: string;
}

// 커뮤니티 목록의 글 한 줄
const FeedItem = ({ feed, to }: FeedItemProps) => (
  <article className={styles["feed-item"]}>
    <Link to={to} className={styles["feed-item__link"]}>
      <div className={styles["feed-item__text"]}>
        <h3 className={styles["feed-item__title"]}>{feed.title}</h3>
        <p className={styles["feed-item__contents"]}>{feed.contents}</p>
        <p className={styles["feed-item__meta"]}>
          <span>{feed.nickName}</span>
          <time dateTime={feed.localDateTime}>{formatRelativeTime(feed.localDateTime)}</time>
        </p>
        <ul className={styles["feed-item__counts"]}>
          <li aria-label={`좋아요 ${feed.reactionCount}`}>
            {feed.isReacted ? <IoHeart aria-hidden="true" /> : <IoHeartOutline aria-hidden="true" />}
            {feed.reactionCount}
          </li>
          <li aria-label={`댓글 ${feed.commentCount}`}>
            <IoChatbubbleOutline aria-hidden="true" />
            {feed.commentCount}
          </li>
          <li aria-label={`조회 ${feed.viewCount}`}>
            <IoEyeOutline aria-hidden="true" />
            {feed.viewCount}
          </li>
        </ul>
      </div>
      {feed.thumbnailFileUrl && (
        <img className={styles["feed-item__thumb"]} src={feed.thumbnailFileUrl} alt="" loading="lazy" />
      )}
    </Link>
  </article>
);

export default FeedItem;
