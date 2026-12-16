import dayjs from "dayjs";
import type { VisitorCarStatus } from "@/hooks/useVisitorCar";

export const VISITOR_STATUS_LABEL: Record<VisitorCarStatus, string> = {
  SCHEDULED: "방문 예정",
  VISITING: "방문 중",
  ENDED: "방문 종료",
};

export const VISITOR_STATUS_TONE: Record<VisitorCarStatus, "primary" | "green" | "gray"> = {
  SCHEDULED: "primary",
  VISITING: "green",
  ENDED: "gray",
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const formatPoint = (value: string) => {
  const d = dayjs(value);
  return `${d.month() + 1}.${d.date()}(${WEEKDAYS[d.day()]}) ${d.format("HH:mm")}`;
};

/** 방문 기간: 같은 날이면 "12.20(일) 14:00 ~ 18:00", 다른 날이면 끝 날짜도 표시 */
export const formatVisitPeriod = (start: string, end: string) => {
  const sameDay = dayjs(start).isSame(dayjs(end), "day");
  return `${formatPoint(start)} ~ ${sameDay ? dayjs(end).format("HH:mm") : formatPoint(end)}`;
};

/** 차량 번호 표시: 공백 제거 */
export const normalizeCarNumber = (value: string) => value.replace(/\s/g, "");

/** datetime-local 값 "YYYY-MM-DDTHH:mm" */
export const toDateTimeInput = (value: dayjs.Dayjs) => value.format("YYYY-MM-DDTHH:mm");

/** 다음 정각(또는 30분) 시각: 등록 화면의 기본 방문 시작 */
export const nextHalfHour = (now = dayjs()) => {
  const rounded = now.second(0).millisecond(0);
  return rounded.minute() < 30 ? rounded.minute(30) : rounded.add(1, "hour").minute(0);
};
