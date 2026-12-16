// 커뮤니티 글 금칙어 (서버에 금칙어 API가 없어 화면에서만 검사한다)
// 목록은 운영 정책이 정해지면 교체한다
const FORBIDDEN_WORDS = [
  "시발",
  "씨발",
  "ㅅㅂ",
  "병신",
  "ㅂㅅ",
  "개새끼",
  "좆",
  "지랄",
  "미친놈",
  "미친년",
  "fuck",
  "shit",
];

// 공백·특수문자를 끼워 넣은 경우도 잡도록 글자만 남겨 비교
const normalize = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

// 글에 들어 있는 금칙어 목록 (없으면 빈 배열)
export const findForbiddenWords = (...texts: string[]): string[] => {
  const target = normalize(texts.join(""));
  return FORBIDDEN_WORDS.filter((word) => target.includes(normalize(word)));
};
