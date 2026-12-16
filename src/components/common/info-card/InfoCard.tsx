import type { ReactNode } from "react";
import styles from "./InfoCard.module.scss";

export type InfoRow = [label: string, value: ReactNode];

interface InfoCardProps {
  rows: InfoRow[];
}

// 라벨·값 정보 카드 (예약 내용, 방문 차량 정보 등). 라벨 폭은 --info-label-width
const InfoCard = ({ rows }: InfoCardProps) => (
  <dl className={styles["info-card"]}>
    {rows.map(([label, value]) => (
      <div key={label} className={styles["info-card__row"]}>
        <dt className={styles["info-card__label"]}>{label}</dt>
        <dd className={styles["info-card__value"]}>{value}</dd>
      </div>
    ))}
  </dl>
);

export default InfoCard;
