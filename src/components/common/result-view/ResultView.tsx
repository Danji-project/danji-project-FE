import type { ReactNode } from "react";
import { IoAlertCircle, IoCheckmarkCircle } from "react-icons/io5";
import { cx } from "@/utils/cx";
import styles from "./ResultView.module.scss";

interface ResultViewProps {
  title: string;
  description?: ReactNode;
  tone?: "success" | "error";
}

// 결과 안내 화면 본문 (가입 완료, 비밀번호 변경 완료, 소셜 로그인 실패 등)
const ResultView = ({ title, description, tone = "success" }: ResultViewProps) => {
  const Icon = tone === "success" ? IoCheckmarkCircle : IoAlertCircle;

  return (
    <div className={styles["result-view"]}>
      <Icon
        className={cx(styles["result-view__icon"], styles[`result-view__icon--${tone}`])}
        aria-hidden="true"
      />
      <h2 className={styles["result-view__title"]}>{title}</h2>
      {description && <p className={styles["result-view__desc"]}>{description}</p>}
    </div>
  );
};

export default ResultView;
