import type { ReactNode } from "react";
import styles from "./BottomCta.module.scss";

interface BottomCtaProps {
  children: ReactNode;
}

// 화면 하단에 붙는 주요 버튼 영역 (가입하기, 다음 등). 스크롤해도 아래에 고정
const BottomCta = ({ children }: BottomCtaProps) => {
  return <div className={styles["bottom-cta"]}>{children}</div>;
};

export default BottomCta;
