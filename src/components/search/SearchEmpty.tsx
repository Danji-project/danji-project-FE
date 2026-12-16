import styles from "./SearchEmpty.module.scss";

// 섹션 안의 빈 상태 문구
const SearchEmpty = ({ children }: { children: string }) => (
  <p className={styles["search-empty"]}>{children}</p>
);

export default SearchEmpty;
