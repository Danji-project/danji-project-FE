import { IoChevronBack } from "react-icons/io5";
import { useNavigate } from "react-router";
import SearchBox from "@/components/common/search-box/SearchBox";
import styles from "./SearchHeader.module.scss";

interface SearchHeaderProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (keyword: string) => void;
  autoFocus?: boolean;
}

// 검색 화면 상단 (뒤로가기 + 검색창, sticky)
const SearchHeader = ({ value, onChange, onSubmit, autoFocus }: SearchHeaderProps) => {
  const navigate = useNavigate();

  return (
    <header className={styles["search-header"]}>
      <button
        type="button"
        className={styles["search-header__back"]}
        onClick={() => navigate(-1)}
        aria-label="뒤로가기"
      >
        <IoChevronBack />
      </button>
      <SearchBox
        value={value}
        onChange={onChange}
        onClear={() => onChange("")}
        onSubmit={onSubmit}
        autoFocus={autoFocus}
      />
    </header>
  );
};

export default SearchHeader;
