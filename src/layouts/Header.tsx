import type { ReactNode } from "react";
import { IoChevronBack } from "react-icons/io5";
import { useNavigate } from "react-router";
import { cx } from "@/utils/cx";
import styles from "./Header.module.scss";

interface HeaderProps {
  title?: string;
  /** 뒤로가기 버튼 표시 (기본 true) */
  showBack?: boolean;
  /** 뒤로가기 동작. 없으면 history back */
  onBack?: () => void;
  /** 뒤로가기 대신 왼쪽에 둘 요소 (로고, 메뉴 버튼 등) */
  left?: ReactNode;
  /** 오른쪽 액션 슬롯 (아이콘 버튼, 텍스트 버튼) */
  right?: ReactNode;
  /** 제목 왼쪽 정렬 (기본 가운데) */
  alignLeft?: boolean;
  /** 하단 구분선 */
  bordered?: boolean;
}

// Figma `Header` (56px). 스크롤 영역 맨 위에 sticky로 고정
const Header = ({
  title,
  showBack = true,
  onBack,
  left,
  right,
  alignLeft = false,
  bordered = false,
}: HeaderProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  return (
    <header className={cx(styles["header"], bordered && styles["header--bordered"])}>
      <div className={styles["header__left"]}>
        {left ??
          (showBack && (
            <button
              type="button"
              className={styles["header__icon-button"]}
              onClick={handleBack}
              aria-label="뒤로가기"
            >
              <IoChevronBack />
            </button>
          ))}
      </div>
      {title && (
        <h1
          className={cx(
            styles["header__title"],
            alignLeft && styles["header__title--left"]
          )}
        >
          {title}
        </h1>
      )}
      <div className={styles["header__right"]}>{right}</div>
    </header>
  );
};

export default Header;
