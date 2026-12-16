import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./Badge.module.scss";

type BadgeTone = "primary" | "pink" | "green" | "gray";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
}

// Figma `뱃지` (높이 28). 카테고리 구분: primary·sub01(pink)·sub02(green)
const Badge = ({ children, tone = "primary" }: BadgeProps) => {
  return (
    <span className={cx(styles["badge"], styles[`badge--${tone}`])}>
      {children}
    </span>
  );
};

export default Badge;
