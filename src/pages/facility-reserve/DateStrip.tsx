import dayjs from "dayjs";
import { cx } from "@/utils/cx";
import { weekdayOf } from "@/utils/reservation";
import styles from "./DateStrip.module.scss";

interface DateStripProps {
  /** "YYYY-MM-DD" 목록 */
  dates: string[];
  value: string;
  onChange: (date: string) => void;
}

// Figma `캘린더(주/일)`: 날짜를 가로로 넘겨 고른다 (오늘부터 예약 가능한 날까지)
const DateStrip = ({ dates, value, onChange }: DateStripProps) => (
  <ul className={styles["date-strip"]} aria-label="예약 날짜">
    {dates.map((date) => {
      const d = dayjs(date);
      const weekday = weekdayOf(date);
      const selected = date === value;
      return (
        <li key={date}>
          <button
            type="button"
            className={cx(
              styles["date-strip__day"],
              selected && styles["date-strip__day--selected"],
              weekday === "일" && styles["date-strip__day--sunday"]
            )}
            aria-pressed={selected}
            aria-label={`${d.month() + 1}월 ${d.date()}일 ${weekday}요일`}
            onClick={() => onChange(date)}
          >
            <span className={styles["date-strip__weekday"]}>{weekday}</span>
            <span className={styles["date-strip__date"]}>{d.date()}</span>
          </button>
        </li>
      );
    })}
  </ul>
);

export default DateStrip;
