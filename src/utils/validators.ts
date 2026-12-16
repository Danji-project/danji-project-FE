// 입력값 검증 (순수 함수). 실패 시 사용자에게 보여줄 문구는 VALIDATION_MESSAGE

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,16}$/;
const PHONE_REGEX = /^01\d{8,9}$/;
const CODE_REGEX = /^\d{6}$/;

export const isEmail = (value: string) => EMAIL_REGEX.test(value.trim());

/** 영문·숫자·특수문자 포함 8~16자 */
export const isPassword = (value: string) => PASSWORD_REGEX.test(value);

/** 하이픈 없는 휴대폰 번호 (01012345678) */
export const isPhoneNumber = (value: string) => PHONE_REGEX.test(value);

/** 인증번호 6자리 */
export const isCertificationCode = (value: string) => CODE_REGEX.test(value);

/** 이름 2~10자 */
export const isName = (value: string) => {
  const length = value.trim().length;
  return length >= 2 && length <= 10;
};

/** 닉네임 2~10자 */
export const isNickname = isName;

/** 차량 번호 (12가3456, 123가4567). 공백은 빼고 검사 */
export const isCarNumber = (value: string) => /^\d{2,3}[가-힣]\d{4}$/.test(value.replace(/\s/g, ""));

/** 방문 차량 번호: 지역 표기가 붙은 옛 번호판(서울12가3456)도 허용 (서버 VisitorCarService와 같은 규칙) */
export const isVisitorCarNumber = (value: string) =>
  /^([가-힣]{2})?\d{2,3}[가-힣]\d{4}$/.test(value.replace(/\s/g, ""));

/** 숫자만 남김 (휴대폰 번호·인증번호 입력) */
export const onlyDigits = (value: string) => value.replace(/\D/g, "");

export const VALIDATION_MESSAGE = {
  EMAIL: "이메일 형식이 올바르지 않습니다.",
  PASSWORD: "영문, 숫자, 특수문자를 포함해 8~16자로 입력해 주세요.",
  PASSWORD_CONFIRM: "비밀번호가 일치하지 않습니다.",
  PHONE: "휴대폰 번호 11자리를 숫자만 입력해 주세요.",
  NAME: "이름은 2~10자로 입력해 주세요.",
  NICKNAME: "닉네임은 2~10자로 입력해 주세요.",
  CAR_NUMBER: "차량 번호 형식이 올바르지 않습니다. (예: 12가3456)",
  VISITOR_CAR_NUMBER: "차량 번호 형식이 올바르지 않습니다. (예: 12가3456, 서울12가3456)",
} as const;
