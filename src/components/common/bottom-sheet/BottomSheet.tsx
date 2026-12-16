import { useId, type ReactNode } from "react";
import Portal from "@/components/common/portal/Portal";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import styles from "./BottomSheet.module.scss";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** 하단 고정 영역 (확인 버튼 등) */
  footer?: ReactNode;
}

// 바텀시트 (동수 설정, 단지 채팅 참여 등). Body 좌우 패딩 40
const BottomSheet = ({ open, onClose, title, children, footer }: BottomSheetProps) => {
  const titleId = useId();

  useEscapeKey(open, onClose);

  if (!open) return null;

  return (
    <Portal>
      <div className={styles["bottom-sheet__dim"]} onClick={onClose}>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          className={styles["bottom-sheet"]}
          onClick={(e) => e.stopPropagation()}
        >
          <span className={styles["bottom-sheet__handle"]} aria-hidden="true" />
          {title && (
            <h2 id={titleId} className={styles["bottom-sheet__title"]}>
              {title}
            </h2>
          )}
          <div className={styles["bottom-sheet__body"]}>{children}</div>
          {footer && <div className={styles["bottom-sheet__footer"]}>{footer}</div>}
        </div>
      </div>
    </Portal>
  );
};

export default BottomSheet;
