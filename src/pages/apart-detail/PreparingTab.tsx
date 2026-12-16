import ResultView from "@/components/common/result-view/ResultView";
import styles from "./PreparingTab.module.scss";

// 아직 API가 없는 탭 (시설: 6단계, 공지: 피드 종류 필터 API 필요)
const PreparingTab = ({ title }: { title: string }) => (
  <div className={styles["preparing-tab"]}>
    <ResultView tone="error" title={title} description="조금만 기다려 주세요." />
  </div>
);

export default PreparingTab;
