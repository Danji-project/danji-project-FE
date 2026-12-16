import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./Tag.module.scss";

interface TagProps {
  children: ReactNode;
  selected?: boolean;
  /** 있으면 버튼(필터 칩)으로 동작 */
  onClick?: () => void;
  icon?: ReactNode;
}

// Figma `카테고리/Category Tag` (높이 36, 폭은 텍스트에 맞춤)
const Tag = ({ children, selected = false, onClick, icon }: TagProps) => {
  const className = cx(styles["tag"], selected && styles["tag--selected"]);

  if (!onClick) {
    return (
      <span className={className}>
        {icon}
        {children}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={className}
      aria-pressed={selected}
      onClick={onClick}
    >
      {icon}
      {children}
    </button>
  );
};

export default Tag;
