import { useId, type ReactNode } from "react";
import styles from "./SearchSection.module.scss";

interface SearchSectionProps {
  title: string;
  /** 제목 오른쪽 (전체 보기 등) */
  action?: ReactNode;
  children: ReactNode;
}

// 메인·검색 화면의 제목 + 내용 묶음 (최근 검색어, 인기 검색어, 최근 본 단지)
const SearchSection = ({ title, action, children }: SearchSectionProps) => {
  const titleId = useId();

  return (
    <section className={styles["search-section"]} aria-labelledby={titleId}>
      <div className={styles["search-section__head"]}>
        <h2 id={titleId} className={styles["search-section__title"]}>
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
};

export default SearchSection;
