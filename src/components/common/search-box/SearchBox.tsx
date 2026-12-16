import type { ComponentPropsWithRef, FormEvent } from "react";
import { IoCloseCircle, IoSearch } from "react-icons/io5";
import styles from "./SearchBox.module.scss";

interface SearchBoxProps
  extends Omit<ComponentPropsWithRef<"input">, "onChange" | "onSubmit" | "value"> {
  value: string;
  onChange: (value: string) => void;
  /** Enter 또는 검색 버튼 */
  onSubmit?: (value: string) => void;
  /** 있으면 입력값이 있을 때 지우기 버튼 표시 */
  onClear?: () => void;
}

// Figma `검색창` (350 × 42)
const SearchBox = ({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = "단지명 또는 지역을 검색해 보세요",
  ...rest
}: SearchBoxProps) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit?.(value.trim());
  };

  return (
    <form role="search" className={styles["search-box"]} onSubmit={handleSubmit}>
      <input
        type="search"
        className={styles["search-box__input"]}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        enterKeyHint="search"
        {...rest}
      />
      {onClear && value && (
        <button
          type="button"
          className={styles["search-box__clear"]}
          onClick={onClear}
          aria-label="검색어 지우기"
        >
          <IoCloseCircle />
        </button>
      )}
      <button type="submit" className={styles["search-box__submit"]} aria-label="검색">
        <IoSearch />
      </button>
    </form>
  );
};

export default SearchBox;
