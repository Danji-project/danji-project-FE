import { useState } from "react";
import { IoBookmark } from "react-icons/io5";
import { useSearchParams } from "react-router";
import ApartCard from "@/components/common/apart-card/ApartCard";
import ApartCardGrid from "@/components/common/apart-card/ApartCardGrid";
import ApartCardSkeleton from "@/components/common/apart-card/ApartCardSkeleton";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import Tabs, { type TabItem } from "@/components/common/tabs/Tabs";
import FeedItem from "@/components/community/FeedItem";
import {
  useApartmentBookmarks,
  useFeedBookmarks,
  useRemoveFeedBookmark,
  type FeedBookmark,
} from "@/hooks/useBookmark";
import type { FeedItemData } from "@/hooks/useFeeds";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import { feedDetailPath } from "@/utils/feedPath";
import styles from "./Bookmarks.module.scss";

type BookmarkTab = "apartments" | "feeds";

const TABS: TabItem<BookmarkTab>[] = [
  { value: "apartments", label: "단지" },
  { value: "feeds", label: "스크랩한 글" },
];

// 즐겨찾기 응답에는 좋아요 여부가 없어 false로 둔다
const toFeedSummary = (bookmark: FeedBookmark): FeedItemData => ({
  feedId: bookmark.feedId,
  memberId: bookmark.memberId,
  nickName: bookmark.nickname,
  title: bookmark.title,
  contents: bookmark.contents,
  localDateTime: bookmark.createdAt,
  viewCount: bookmark.viewCount,
  reactionCount: bookmark.reactionCount,
  commentCount: bookmark.commentCount,
  bookmarkCount: bookmark.bookmarkCount,
  thumbnailFileUrl: bookmark.thumbnailFileUrl,
  isReacted: false,
});

// Figma `즐겨찾기 - 항목 존재`. 탭은 주소(?tab=feeds)에 둔다
const Bookmarks = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: BookmarkTab = searchParams.get("tab") === "feeds" ? "feeds" : "apartments";

  return (
    <PageLayout padded={false} header={<Header title="즐겨찾기" />}>
      <Tabs
        items={TABS}
        value={tab}
        onChange={(next) => setSearchParams({ tab: next }, { replace: true })}
        sticky
        aria-label="즐겨찾기 종류"
      />
      {tab === "apartments" ? <ApartmentBookmarks /> : <FeedBookmarks />}
    </PageLayout>
  );
};

const ApartmentBookmarks = () => {
  const { data, error, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useApartmentBookmarks();
  const sentinelRef = useInfiniteScroll<HTMLDivElement>(
    () => fetchNextPage(),
    hasNextPage && !isFetchingNextPage
  );

  if (isPending) {
    return (
      <div className={styles["bookmarks__body"]}>
        <ApartCardGrid>
          <ApartCardSkeleton />
          <ApartCardSkeleton />
        </ApartCardGrid>
      </div>
    );
  }
  if (isError) {
    return (
      <ResultView tone="error" title="즐겨찾기를 불러오지 못했어요" description={getErrorMessage(error)} />
    );
  }
  if (data.length === 0) {
    return (
      <ResultView
        tone="error"
        title="즐겨찾기한 단지가 없어요"
        description="검색 결과에서 단지 카드의 책갈피를 눌러 보세요."
      />
    );
  }

  return (
    <div className={styles["bookmarks__body"]}>
      <ApartCardGrid>
        {data.map((bookmark) => (
          <ApartCard
            key={bookmark.bookmarkId}
            bookmarkable
            apartment={{
              id: bookmark.apartmentId,
              name: bookmark.name,
              region: bookmark.region,
              location: bookmark.location,
              totalUnit: bookmark.totalUnit,
              buildingCount: bookmark.buildingCount,
              thumbnailFileUrl: bookmark.thumbnailFileUrl,
              isBookmarked: true,
            }}
          />
        ))}
      </ApartCardGrid>
      <div ref={sentinelRef} aria-hidden="true" />
    </div>
  );
};

const FeedBookmarks = () => {
  const { data, error, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useFeedBookmarks();
  const removeBookmark = useRemoveFeedBookmark();
  const [notice, setNotice] = useState<string | null>(null);
  const sentinelRef = useInfiniteScroll<HTMLDivElement>(
    () => fetchNextPage(),
    hasNextPage && !isFetchingNextPage
  );

  if (isPending) return <p className={styles["bookmarks__status"]}>불러오는 중…</p>;
  if (isError) {
    return (
      <ResultView tone="error" title="스크랩한 글을 불러오지 못했어요" description={getErrorMessage(error)} />
    );
  }
  if (data.length === 0) {
    return (
      <ResultView
        tone="error"
        title="스크랩한 글이 없어요"
        description="커뮤니티 글에서 스크랩을 누르면 여기에 모여요."
      />
    );
  }

  return (
    <>
      <ul>
        {data.map((bookmark) => (
          <li key={bookmark.bookmarkId} className={styles["bookmarks__feed"]}>
            <FeedItem feed={toFeedSummary(bookmark)} to={feedDetailPath(bookmark.feedId)} />
            <button
              type="button"
              className={styles["bookmarks__remove"]}
              aria-label={`'${bookmark.title}' 스크랩 해제`}
              disabled={removeBookmark.isPending}
              onClick={() =>
                removeBookmark.mutate(bookmark.feedId, {
                  onError: (e) => setNotice(getErrorMessage(e)),
                })
              }
            >
              <IoBookmark />
            </button>
          </li>
        ))}
      </ul>
      <div ref={sentinelRef} aria-hidden="true" />
      <Popup open={notice !== null} title="스크랩을 해제하지 못했어요" onConfirm={() => setNotice(null)}>
        {notice}
      </Popup>
    </>
  );
};

export default Bookmarks;
