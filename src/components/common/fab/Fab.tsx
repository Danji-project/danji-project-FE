import type { ReactNode } from "react";
import { IoPencil } from "react-icons/io5";
import Portal from "@/components/common/portal/Portal";
import styles from "./Fab.module.scss";

interface FabProps {
  onClick: () => void;
  /** 아이콘만 있으므로 필수 */
  "aria-label": string;
  icon?: ReactNode;
}

// Figma `FAB` (52 × 52, 글쓰기). 기기 화면 오른쪽 아래에 고정
const Fab = ({ onClick, icon = <IoPencil />, "aria-label": ariaLabel }: FabProps) => {
  return (
    <Portal>
      <button
        type="button"
        className={styles["fab"]}
        onClick={onClick}
        aria-label={ariaLabel}
      >
        {icon}
      </button>
    </Portal>
  );
};

export default Fab;
