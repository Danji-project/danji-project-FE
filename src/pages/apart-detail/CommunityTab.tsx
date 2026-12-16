import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import Dropdown, { type DropdownOption } from "@/components/common/dropdown/Dropdown";
import Fab from "@/components/common/fab/Fab";
import ResultView from "@/components/common/result-view/ResultView";
import FeedItem from "@/components/community/FeedItem";
import { useFeedList, type FeedSort } from "@/hooks/useFeeds";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useAuthStore } from "@/stores/useAuthStore";
import { getErrorMessage } from "@/utils/apiError";
import { feedDetailPath } from "@/utils/feedPath";
import { useApartDetail } from "./apartDetailContext";
import styles from "./CommunityTab.module.scss";

const SORT_OPTIONS: DropdownOption<FeedSort>[] = [
  { value: "ALL", label: "전체" },
  { value: "LATEST", label: "최신순" },
  { value: "POPULAR", label: "인기순" },
];

// 단지상세 `커뮤니티` 탭: 정렬 필터, 글 목록(무한 스크롤), 글쓰기
const CommunityTab = () => {
  const { apartmentId } = useApartDetail();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const navigate = useNavigate();
  const location = useLocation();
  const [sort, setSort] = useState<FeedSort>("ALL");

  const { data: feeds, error, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useFeedList(apartmentId, sort);

  const sentinelRef = useInfiniteScroll<HTMLDivElement>(
    () => fetchNextPage(),
    hasNextPage && !isFetchingNextPage
  );

  const write = () => {
    if (isLoggedIn) navigate(`/apart-info/${apartmentId}/write`);
    else navigate("/login", { state: { from: location.pathname } });
  };

  const renderList = () => {
    if (isPending) return <p className={styles["community__status"]}>불러오는 중…</p>;
    if (isError) {
      return (
        <ResultView tone="error" title="글을 불러오지 못했어요" description={getErrorMessage(error)} />
      );
    }
    if (feeds.length === 0) {
      return (
        <ResultView
          tone="error"
          title="아직 글이 없어요"
          description="이웃에게 첫 글을 남겨 보세요."
        />
      );
    }
    return (
      <>
        <ul>
          {feeds.map((feed) => (
            <li key={feed.feedId}>
              <FeedItem feed={feed} to={feedDetailPath(feed.feedId, apartmentId)} />
            </li>
          ))}
        </ul>
        {isFetchingNextPage && <p className={styles["community__status"]}>불러오는 중…</p>}
        <div ref={sentinelRef} aria-hidden="true" />
      </>
    );
  };

  return (
    <div className={styles["community"]}>
      <div className={styles["community__toolbar"]}>
        <Dropdown options={SORT_OPTIONS} value={sort} onChange={setSort} aria-label="정렬" />
      </div>
      {renderList()}
      <Fab onClick={write} aria-label="글쓰기" />
    </div>
  );
};

export default CommunityTab;
