// 시설 정보 표시용 포맷

/** "09:00:00" → "09:00" */
export const formatClock = (time: string) => time.slice(0, 5);

/** 운영 시간 "09:00 ~ 22:00" */
export const formatOpenHours = (openTime: string, closeTime: string) =>
  `${formatClock(openTime)} ~ ${formatClock(closeTime)}`;

/** 이용 요금. null 또는 0이면 무료 */
export const formatFee = (fee: number | null) => (fee ? `${fee.toLocaleString()}원` : "무료");

/** 분 → "30분", "1시간", "1시간 30분" */
export const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}분`;
  return rest === 0 ? `${hours}시간` : `${hours}시간 ${rest}분`;
};

export const facilityDetailPath = (apartmentId: number, facilityId: number) =>
  `/apart-info/${apartmentId}/facility/${facilityId}`;
