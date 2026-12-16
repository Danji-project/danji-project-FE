import { useId, type ReactNode } from "react";
import Button from "@/components/common/button/Button";
import Portal from "@/components/common/portal/Portal";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import styles from "./Popup.module.scss";

interface PopupProps {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmText?: string;
  /** 있으면 버튼 2개 (취소 + 확인) */
  cancelText?: string;
  onConfirm: () => void;
  /** 취소 버튼, 배경 클릭, Esc. 없으면 onConfirm으로 닫음 */
  onClose?: () => void;
  confirmDisabled?: boolean;
}

// Figma `팝업` (330 폭, 제목·본문·버튼 1~2개)
const Popup = ({
  open,
  title,
  children,
  confirmText = "확인",
  cancelText,
  onConfirm,
  onClose,
  confirmDisabled,
}: PopupProps) => {
  const titleId = useId();
  const close = onClose ?? onConfirm;

  useEscapeKey(open, close);

  if (!open) return null;

  return (
    <Portal>
      <div className={styles["popup__dim"]} onClick={close}>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={styles["popup"]}
          onClick={(e) => e.stopPropagation()}
        >
          <h2 id={titleId} className={styles["popup__title"]}>
            {title}
          </h2>
          {children && <div className={styles["popup__body"]}>{children}</div>}
          <div className={styles["popup__actions"]}>
            {cancelText && (
              <Button size="m" variant="outline" onClick={close}>
                {cancelText}
              </Button>
            )}
            <Button
              size="m"
              onClick={onConfirm}
              disabled={confirmDisabled}
              autoFocus
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default Popup;
