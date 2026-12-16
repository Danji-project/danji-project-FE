import { useState } from "react";
import { IoMenu } from "react-icons/io5";
import { Link, useNavigate } from "react-router";
import ApartCard from "@/components/common/apart-card/ApartCard";
import ApartCardGrid from "@/components/common/apart-card/ApartCardGrid";
import ApartCardSkeleton from "@/components/common/apart-card/ApartCardSkeleton";
import SearchBox from "@/components/common/search-box/SearchBox";
import SideNav from "@/components/common/side-nav/SideNav";
import RankedKeywords from "@/components/search/RankedKeywords";
import SearchEmpty from "@/components/search/SearchEmpty";
import SearchSection from "@/components/search/SearchSection";
import { useMyInfo } from "@/hooks/useMyInfo";
import { usePopularKeywords, useRecentApartments } from "@/hooks/useSearch";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { useAuthStore } from "@/stores/useAuthStore";
import { SEARCH_INIT_PATH, searchResultPath } from "@/utils/searchPath";
import CategoryMenu from "./CategoryMenu";
import styles from "./MainPage.module.scss";

// Figma `Main(로그인)`, `Main(비로그인)`, `메뉴 클릭`
const MainPage = () => {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: me } = useMyInfo(isLoggedIn);
  const popular = usePopularKeywords();
  const recentApartments = useRecentApartments(isLoggedIn);

  const goSearch = (keyword: string) => navigate(searchResultPath(keyword));

  return (
    <PageLayout
      header={
        <Header
          left={<span className={styles["main__logo"]}>DANJITALK</span>}
          right={
            isLoggedIn ? (
              <button
                type="button"
                className={styles["main__menu-button"]}
                onClick={() => setMenuOpen(true)}
                aria-label="메뉴 열기"
                aria-haspopup="dialog"
              >
                <IoMenu />
              </button>
            ) : (
              <Link to="/login" className={styles["main__login"]}>
                로그인
              </Link>
            )
          }
        />
      }
    >
      <div className={styles["main"]}>
        <h1 className={styles["main__greeting"]}>
          {isLoggedIn && me ? (
            <>
              {me.nickname}님,
              <br />
              {me.apartmentName ? `${me.apartmentName} 소식이에요` : "반가워요"}
            </>
          ) : (
            <>
              우리 단지 이야기,
              <br />
              단지톡에서 나눠요
            </>
          )}
        </h1>

        {/* 입력은 검색 화면에서. 누르거나 Enter면 이동 */}
        <SearchBox
          value=""
          onChange={() => undefined}
          onClick={() => navigate(SEARCH_INIT_PATH)}
          onSubmit={() => navigate(SEARCH_INIT_PATH)}
          readOnly
          placeholder="궁금한 단지를 검색해 보세요"
        />

        <CategoryMenu isLoggedIn={isLoggedIn} apartmentId={me?.apartmentId} />

        {isLoggedIn && (
          <SearchSection title="최근 본 단지">
            {recentApartments.isPending ? (
              <ApartCardGrid>
                <ApartCardSkeleton />
                <ApartCardSkeleton />
              </ApartCardGrid>
            ) : recentApartments.data?.length ? (
              <ApartCardGrid>
                {recentApartments.data.map((apartment) => (
                  <ApartCard key={apartment.id} apartment={apartment} />
                ))}
              </ApartCardGrid>
            ) : (
              <SearchEmpty>아직 둘러본 단지가 없어요.</SearchEmpty>
            )}
          </SearchSection>
        )}

        <SearchSection title="인기 검색어">
          {popular.data?.length ? (
            <RankedKeywords keywords={popular.data} onSelect={goSearch} />
          ) : (
            !popular.isPending && <SearchEmpty>아직 인기 검색어가 없어요.</SearchEmpty>
          )}
        </SearchSection>
      </div>

      <SideNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </PageLayout>
  );
};

export default MainPage;
