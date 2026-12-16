import Tag from "@/components/common/tag/Tag";
import styles from "./KeywordTags.module.scss";

interface KeywordTagsProps {
  keywords: string[];
  onSelect: (keyword: string) => void;
}

// 최근 검색어 (가로 스크롤 칩)
const KeywordTags = ({ keywords, onSelect }: KeywordTagsProps) => (
  <ul className={styles["keyword-tags"]}>
    {keywords.map((keyword) => (
      <li key={keyword}>
        <Tag onClick={() => onSelect(keyword)}>{keyword}</Tag>
      </li>
    ))}
  </ul>
);

export default KeywordTags;
