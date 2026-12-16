import type { AvailabilitySlot } from "@/hooks/useFacilityReservation";
import { cx } from "@/utils/cx";
import { formatClock } from "@/utils/facility";
import type { SlotRange } from "@/utils/reservation";
import styles from "./SlotPicker.module.scss";

interface SlotPickerProps {
  slots: AvailabilitySlot[];
  range: SlotRange | null;
  /** 좌석이 있는 시설이면 남은 좌석 수를 보여 준다 */
  hasSeats: boolean;
  onSelect: (index: number) => void;
}

const slotCaption = (slot: AvailabilitySlot, hasSeats: boolean) => {
  if (!slot.available) return "마감";
  return hasSeats ? `${slot.remainingSeatCount ?? 0}석 남음` : "예약 가능";
};

// 시간대 선택: 예약 단위로 나눈 시간대. 처음 누른 시간대부터 뒤쪽 시간대까지 이어서 고를 수 있다
const SlotPicker = ({ slots, range, hasSeats, onSelect }: SlotPickerProps) => (
  <ul className={styles["slot-picker"]} aria-label="예약 시간">
    {slots.map((slot, index) => {
      const selected = range != null && index >= range.start && index <= range.end;
      return (
        <li key={slot.startTime}>
          <button
            type="button"
            className={cx(styles["slot-picker__slot"], selected && styles["slot-picker__slot--selected"])}
            disabled={!slot.available}
            aria-pressed={selected}
            onClick={() => onSelect(index)}
          >
            <span className={styles["slot-picker__time"]}>{formatClock(slot.startTime)}</span>
            <span className={styles["slot-picker__caption"]}>{slotCaption(slot, hasSeats)}</span>
          </button>
        </li>
      );
    })}
  </ul>
);

export default SlotPicker;
