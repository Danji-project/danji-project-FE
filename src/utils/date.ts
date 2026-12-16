import dayjs from "dayjs";

// 게시글·댓글 시각: 방금 전 / N분 전 / N시간 전 / 어제 / YYYY.MM.DD
export const formatRelativeTime = (value: string, now = dayjs()): string => {
  const date = dayjs(value);
  if (!date.isValid()) return "";

  const minutes = now.diff(date, "minute");
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;

  const hours = now.diff(date, "hour");
  if (hours < 24) return `${hours}시간 전`;
  if (now.startOf("day").diff(date.startOf("day"), "day") === 1) return "어제";

  return date.format("YYYY.MM.DD");
};

// 상세 화면 시각: YYYY.MM.DD HH:mm
export const formatDateTime = (value: string): string => {
  const date = dayjs(value);
  return date.isValid() ? date.format("YYYY.MM.DD HH:mm") : "";
};

// 채팅 메시지 시각: 오전 9:05 / 오후 3:20
export const formatChatTime = (value: string): string => {
  const date = dayjs(value);
  if (!date.isValid()) return "";
  return `${date.hour() < 12 ? "오전" : "오후"} ${date.format("h:mm")}`;
};

// 채팅 날짜 구분선: 2026년 12월 16일
export const formatChatDate = (value: string): string => {
  const date = dayjs(value);
  return date.isValid() ? date.format("YYYY년 M월 D일") : "";
};

// 채팅 목록 시각: 오늘이면 시각, 아니면 상대 표기
export const formatChatListTime = (value: string, now = dayjs()): string => {
  const date = dayjs(value);
  if (!date.isValid()) return "";
  return date.isSame(now, "day") ? formatChatTime(value) : formatRelativeTime(value, now);
};
