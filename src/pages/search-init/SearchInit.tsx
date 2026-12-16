import { useState } from "react";
import { IoSearch, IoTimeOutline } from "react-icons/io5";
import { useNavigate } from "react-router";
import ApartCard from "@/components/common/apart-card/ApartCard";
import ApartCardGrid from "@/components/common/apart-card/ApartCardGrid";
import KeywordTags from "@/components/search/KeywordTags";
import RankedKeywords from "@/components/search/RankedKeywords";
import SearchEmpty from "@/components/search/SearchEmpty";
import SearchHeader from "@/components/search/SearchHeader";
import SearchSection from "@/components/search/SearchSection";
import { usePopularKeywords, useRecentApartments, useRecentKeywords } from "@/hooks/useSearch";
import PageLayout from "@/layouts/PageLayout";
import { useAuthStore } from "@/stores/useAuthStore";
import { searchResultPath } from "@/utils/searchPath";
import styles from "./SearchInit.module.scss";

const RECENT_APARTMENT_COUNT = 4;

// Figma `검색화면 - 진입`, `검색어 입력`
const SearchInit = () => {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const navigate = useNavigate();
  const [input, setInput] = useState("");

  const recentKeywords = useRecentKeywords(isLoggedIn);
  const popular = usePopularKeywords();
  const recentApartments = useRecentApartments(isLoggedIn);

  const search = (keyword: string) => {
    const trimmed = keyword.trim();
    if (trimmed) navigate(searchResultPath(trimmed));
  };

  const typed = input.trim();
  // 입력 중: 최근·인기 검색어 중 입력값을 포함하는 것
  const suggestions = typed
    ? [...new Set([...(recentKeywords.data ?? []), ...(popular.data ?? [])])].filter(
        (keyword) => keyword.includes(typed) && keyword !== typed
      )
    : [];

  return (
    <PageLayout
      header={
        <SearchHeader value={input} onChange={setInput} onSubmit={search} autoFocus />
      }
    >
      {typed ? (
        <ul className={styles["search-init__suggestions"]} aria-label="검색어 제안">
          <li>
            <button
              type="button"
              className={styles["search-init__suggestion"]}
              onClick={() => search(typed)}
            >
              <IoSearch aria-hidden="true" />
              <span>
                <mark>{typed}</mark> 검색
              </span>
            </button>
          </li>
          {suggestions.map((keyword) => (
            <li key={keyword}>
              <button
                type="button"
                className={styles["search-init__suggestion"]}
                onClick={() => search(keyword)}
              >
                <IoTimeOutline aria-hidden="true" />
                <span>{keyword}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles["search-init"]}>
          <SearchSection title="최근 검색어">
            {!isLoggedIn ? (
              <SearchEmpty>로그인하면 최근 검색어를 볼 수 있어요.</SearchEmpty>
            ) : recentKeywords.data?.length ? (
              <KeywordTags keywords={recentKeywords.data} onSelect={search} />
            ) : (
              !recentKeywords.isPending && <SearchEmpty>최근 검색어가 없어요.</SearchEmpty>
            )}
          </SearchSection>

          <SearchSection title="인기 검색어">
            {popular.data?.length ? (
              <RankedKeywords keywords={popular.data} onSelect={search} />
            ) : (
              !popular.isPending && <SearchEmpty>아직 인기 검색어가 없어요.</SearchEmpty>
            )}
          </SearchSection>

          {isLoggedIn && !!recentApartments.data?.length && (
            <SearchSection title="최근 본 단지">
              <ApartCardGrid>
                {recentApartments.data.slice(0, RECENT_APARTMENT_COUNT).map((apartment) => (
                  <ApartCard key={apartment.id} apartment={apartment} />
                ))}
              </ApartCardGrid>
            </SearchSection>
          )}
        </div>
      )}
    </PageLayout>
  );
};

export default SearchInit;
