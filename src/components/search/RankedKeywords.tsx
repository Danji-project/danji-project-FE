import styles from "./RankedKeywords.module.scss";

interface RankedKeywordsProps {
  keywords: string[];
  onSelect: (keyword: string) => void;
}

// 인기 검색어 (순위 목록, 2열)
const RankedKeywords = ({ keywords, onSelect }: RankedKeywordsProps) => (
  <ol className={styles["ranked-keywords"]}>
    {keywords.map((keyword, index) => (
      <li key={keyword}>
        <button
          type="button"
          className={styles["ranked-keywords__item"]}
          onClick={() => onSelect(keyword)}
        >
          <span className={styles["ranked-keywords__rank"]}>{index + 1}</span>
          <span className={styles["ranked-keywords__text"]}>{keyword}</span>
        </button>
      </li>
    ))}
  </ol>
);

export default RankedKeywords;
