import { useId, useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { cx } from "@/utils/cx";
import styles from "./InputField.module.scss";

interface InputFieldProps extends Omit<ComponentPropsWithRef<"input">, "size"> {
  label?: string;
  /** 기본 안내 문구 */
  helperText?: string;
  /** 있으면 에러 상태(빨간 테두리 + 문구) */
  errorText?: string;
  /** 문구 없이 에러 테두리만 (예: 로그인 실패 시 아이디 칸) */
  invalid?: boolean;
  /** 있으면 성공 상태(초록 문구) — 예: 사용 가능한 이메일 */
  successText?: string;
  /** 입력칸 오른쪽에 붙는 요소 (중복확인 버튼, 타이머 등) */
  rightSlot?: ReactNode;
}

// Figma `아이디 입력`, `비밀번호 입력`, `input+title`
// type="password"면 보기/숨기기 토글이 붙는다
const InputField = ({
  label,
  helperText,
  errorText,
  invalid = false,
  successText,
  rightSlot,
  type = "text",
  id,
  className,
  disabled,
  ...rest
}: InputFieldProps) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const message = errorText || successText || helperText;
  const hasError = invalid || Boolean(errorText);

  return (
    <div className={cx(styles["input-field"], className)}>
      {label && (
        <label htmlFor={inputId} className={styles["input-field__label"]}>
          {label}
        </label>
      )}
      <div className={styles["input-field__row"]}>
        <div
          className={cx(
            styles["input-field__box"],
            hasError && styles["input-field__box--error"],
            disabled && styles["input-field__box--disabled"]
          )}
        >
          <input
            id={inputId}
            type={isPassword && showPassword ? "text" : type}
            className={styles["input-field__input"]}
            disabled={disabled}
            aria-invalid={hasError}
            aria-describedby={message ? messageId : undefined}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              className={styles["input-field__toggle"]}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
              disabled={disabled}
            >
              {showPassword ? <IoEyeOutline /> : <IoEyeOffOutline />}
            </button>
          )}
        </div>
        {rightSlot}
      </div>
      {message && (
        <p
          id={messageId}
          className={cx(
            styles["input-field__message"],
            errorText && styles["input-field__message--error"],
            !errorText && successText && styles["input-field__message--success"]
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default InputField;
