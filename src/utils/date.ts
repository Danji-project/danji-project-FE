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
