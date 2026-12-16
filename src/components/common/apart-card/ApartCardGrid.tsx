import type { ReactNode } from "react";
import styles from "./ApartCardGrid.module.scss";

// 단지 카드 2열 배치 (167 + 16 + 167)
const ApartCardGrid = ({ children }: { children: ReactNode }) => (
  <div className={styles["apart-card-grid"]}>{children}</div>
);

export default ApartCardGrid;
