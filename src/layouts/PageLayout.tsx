import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import styles from "./PageLayout.module.scss";

interface PageLayoutProps {
  /** 보통 <Header /> */
  header?: ReactNode;
  children: ReactNode;
  /** 하단 고정 버튼 영역 (<BottomCta />) */
  footer?: ReactNode;
  /** 본문 좌우·상단 패딩 (기본 true) */
  padded?: boolean;
}

// 화면 골격: Header(고정) / Body(스크롤) / Footer(하단 고정)
const PageLayout = ({ header, children, footer, padded = true }: PageLayoutProps) => {
  return (
    <div className={styles["page"]}>
      {header}
      <main className={cx(styles["page__body"], padded && styles["page__body--padded"])}>
        {children}
      </main>
      {footer}
    </div>
  );
};

export default PageLayout;
