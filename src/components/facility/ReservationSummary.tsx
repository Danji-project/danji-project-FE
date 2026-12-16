import type { ReactNode } from "react";
import styles from "./ReservationSummary.module.scss";

export type SummaryRow = [label: string, value: ReactNode];

interface ReservationSummaryProps {
  rows: SummaryRow[];
}

// 예약 내용 카드 (예약 확인·완료·내 예약 상세)
const ReservationSummary = ({ rows }: ReservationSummaryProps) => (
  <dl className={styles["reservation-summary"]}>
    {rows.map(([label, value]) => (
      <div key={label} className={styles["reservation-summary__row"]}>
        <dt className={styles["reservation-summary__label"]}>{label}</dt>
        <dd className={styles["reservation-summary__value"]}>{value}</dd>
      </div>
    ))}
  </dl>
);

export default ReservationSummary;
