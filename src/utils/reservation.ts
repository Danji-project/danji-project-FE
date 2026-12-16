import dayjs from "dayjs";
import type { AvailabilitySlot, Reservation } from "@/hooks/useFacilityReservation";
import { formatClock } from "./facility";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** "2026-12-20" → "12월 20일 (일)" */
export const formatReservationDate = (date: string) => {
  const d = dayjs(date);
  return `${d.month() + 1}월 ${d.date()}일 (${WEEKDAYS[d.day()]})`;
};

/** 오늘부터 days일 뒤까지 날짜 목록 ("YYYY-MM-DD") */
export const upcomingDates = (days: number, today = dayjs()) =>
  Array.from({ length: days + 1 }, (_, i) => today.add(i, "day").format("YYYY-MM-DD"));

export const weekdayOf = (date: string) => WEEKDAYS[dayjs(date).day()];

/** 선택한 시간대 범위 (slots 인덱스, start ≤ end) */
export interface SlotRange {
  start: number;
  end: number;
}

/** 범위의 시간대 전체에서 이미 예약된 좌석 */
export const reservedSeatsIn = (slots: AvailabilitySlot[], range: SlotRange) =>
  new Set(slots.slice(range.start, range.end + 1).flatMap((slot) => slot.reservedSeatNumbers));

/**
 * 범위로 예약할 수 있는지: 모든 시간대가 예약 가능하고, 최대 시간 이내이고,
 * 좌석이 있는 시설이면 범위 전체에서 비어 있는 좌석이 하나 이상 있어야 한다
 */
export const isRangeBookable = (
  slots: AvailabilitySlot[],
  range: SlotRange,
  unitMinutes: number,
  maxMinutes: number,
  seatCount: number | null
) => {
  const picked = slots.slice(range.start, range.end + 1);
  if (picked.length === 0 || picked.some((slot) => !slot.available)) return false;
  if (picked.length * unitMinutes > maxMinutes) return false;
  if (seatCount) return reservedSeatsIn(slots, range).size < seatCount;
  return true;
};

/**
 * 시간대를 눌렀을 때 다음 선택 범위.
 * - 하나만 골라 둔 상태에서 뒤쪽 시간대를 누르면 거기까지 이어서 고른다 (예약할 수 있는 범위일 때)
 * - 같은 시간대를 다시 누르면 선택 해제
 * - 그 밖에는 누른 시간대 하나로 새로 고른다
 */
export const nextSlotRange = (
  current: SlotRange | null,
  index: number,
  slots: AvailabilitySlot[],
  unitMinutes: number,
  maxMinutes: number,
  seatCount: number | null
): SlotRange | null => {
  if (!slots[index]?.available) return current;

  if (current && current.start === current.end) {
    if (index === current.start) return null;
    if (index > current.start) {
      const extended = { start: current.start, end: index };
      if (isRangeBookable(slots, extended, unitMinutes, maxMinutes, seatCount)) return extended;
    }
  }
  const single = { start: index, end: index };
  return isRangeBookable(slots, single, unitMinutes, maxMinutes, seatCount) ? single : current;
};

/** 범위의 시작·끝 시각 "HH:mm" */
export const rangeTimes = (slots: AvailabilitySlot[], range: SlotRange) => ({
  startTime: formatClock(slots[range.start].startTime),
  endTime: formatClock(slots[range.end].endTime),
});

export type ReservationState = "upcoming" | "used" | "canceled";

/** 예약 상태: 취소 / 이용 전 / 이용 시작 후 */
export const reservationState = (reservation: Reservation, now = dayjs()): ReservationState => {
  if (reservation.status === "CANCELED") return "canceled";
  const start = dayjs(`${reservation.date}T${reservation.startTime}`);
  return start.isAfter(now) ? "upcoming" : "used";
};

export const RESERVATION_STATE_LABEL: Record<ReservationState, string> = {
  upcoming: "이용 예정",
  used: "이용 완료",
  canceled: "취소됨",
};

/** 상태 뱃지 색 */
export const RESERVATION_STATE_TONE: Record<ReservationState, "primary" | "gray" | "pink"> = {
  upcoming: "primary",
  used: "gray",
  canceled: "pink",
};

/** "10:00 ~ 11:30" */
export const formatReservationTime = (reservation: Reservation) =>
  `${formatClock(reservation.startTime)} ~ ${formatClock(reservation.endTime)}`;

export const reservePath = (apartmentId: number, facilityId: number) =>
  `/apart-info/${apartmentId}/facility/${facilityId}/reserve`;
