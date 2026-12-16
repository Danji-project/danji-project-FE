import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import ApartCard from "@/components/common/apart-card/ApartCard";
import ApartCardGrid from "@/components/common/apart-card/ApartCardGrid";
import ApartCardSkeleton from "@/components/common/apart-card/ApartCardSkeleton";
import ResultView from "@/components/common/result-view/ResultView";
import SearchHeader from "@/components/search/SearchHeader";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useSearchApartments } from "@/hooks/useSearch";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import { SEARCH_INIT_PATH, searchResultPath } from "@/utils/searchPath";
import styles from "./SearchResult.module.scss";

const SKELETON_COUNT = 4;

// Figma `검색화면 - 검색 결과`
const SearchResult = () => {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get("keyword")?.trim() ?? "";

  if (!keyword) return <Navigate to={SEARCH_INIT_PATH} replace />;

  // 검색어가 바뀌면 입력창 상태를 새로 시작
  return <SearchResultView key={keyword} keyword={keyword} />;
};

const SearchResultView = ({ keyword }: { keyword: string }) => {
  const navigate = useNavigate();
  const [input, setInput] = useState(keyword);
  const { data, error, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useSearchApartments(keyword);

  const sentinelRef = useInfiniteScroll<HTMLDivElement>(
    () => fetchNextPage(),
    hasNextPage && !isFetchingNextPage
  );

  const search = (next: string) => {
    const trimmed = next.trim();
    if (trimmed && trimmed !== keyword) navigate(searchResultPath(trimmed), { replace: true });
  };

  const apartments = data?.pages.flatMap((page) => page.apartments) ?? [];
  const total = data?.pages[0]?.totalResultCount ?? 0;

  const renderBody = () => {
    if (isPending) {
      return (
        <ApartCardGrid>
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <ApartCardSkeleton key={i} />
          ))}
        </ApartCardGrid>
      );
    }
    if (isError) {
      return (
        <ResultView
          tone="error"
          title="검색하지 못했어요"
          description={getErrorMessage(error)}
        />
      );
    }
    if (apartments.length === 0) {
      return (
        <ResultView
          tone="error"
          title="검색 결과가 없어요"
          description={
            <>
              단지명이나 지역명을 다시 확인하거나
              <br />
              다른 검색어로 찾아보세요.
            </>
          }
        />
      );
    }
    return (
      <>
        <ApartCardGrid>
          {apartments.map((apartment) => (
            <ApartCard key={apartment.id} apartment={apartment} bookmarkable />
          ))}
          {isFetchingNextPage && (
            <>
              <ApartCardSkeleton />
              <ApartCardSkeleton />
            </>
          )}
        </ApartCardGrid>
        <div ref={sentinelRef} aria-hidden="true" />
      </>
    );
  };

  return (
    <PageLayout header={<SearchHeader value={input} onChange={setInput} onSubmit={search} />}>
      <div className={styles["search-result"]}>
        {!isPending && !isError && apartments.length > 0 && (
          <p className={styles["search-result__count"]} aria-live="polite">
            검색 결과 <strong>{total.toLocaleString()}</strong>건
          </p>
        )}
        {renderBody()}
      </div>
    </PageLayout>
  );
};

export default SearchResult;
