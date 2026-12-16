import { cx } from "@/utils/cx";
import styles from "./SeatPicker.module.scss";

interface SeatPickerProps {
  seatCount: number;
  /** 고른 시간대 안에 이미 예약된 좌석 */
  reserved: Set<number>;
  value: number | null;
  onChange: (seat: number) => void;
}

// Figma `좌석선택`: 번호가 붙은 좌석 격자. 예약된 좌석은 고를 수 없다
const SeatPicker = ({ seatCount, reserved, value, onChange }: SeatPickerProps) => (
  <div>
    <ul className={styles["seat-picker"]} aria-label="좌석">
      {Array.from({ length: seatCount }, (_, i) => i + 1).map((seat) => {
        const taken = reserved.has(seat);
        const selected = seat === value;
        return (
          <li key={seat}>
            <button
              type="button"
              className={cx(styles["seat-picker__seat"], selected && styles["seat-picker__seat--selected"])}
              disabled={taken}
              aria-pressed={selected}
              aria-label={`${seat}번 좌석${taken ? " (예약됨)" : ""}`}
              onClick={() => onChange(seat)}
            >
              {seat}
            </button>
          </li>
        );
      })}
    </ul>
    <ul className={styles["seat-picker__legend"]} aria-hidden="true">
      <li>
        <span className={styles["seat-picker__swatch"]} />
        선택 가능
      </li>
      <li>
        <span className={cx(styles["seat-picker__swatch"], styles["seat-picker__swatch--selected"])} />
        선택
      </li>
      <li>
        <span className={cx(styles["seat-picker__swatch"], styles["seat-picker__swatch--taken"])} />
        예약됨
      </li>
    </ul>
  </div>
);

export default SeatPicker;
