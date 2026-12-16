// 조건부 className 결합: cx("a", isOn && "b", undefined) → "a b"
export const cx = (...names: Array<string | false | null | undefined>) =>
  names.filter(Boolean).join(" ");
