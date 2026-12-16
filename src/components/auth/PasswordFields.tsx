import InputField from "@/components/common/input-field/InputField";
import { VALIDATION_MESSAGE, isPassword } from "@/utils/validators";

interface PasswordFieldsProps {
  password: string;
  confirm: string;
  onPasswordChange: (value: string) => void;
  onConfirmChange: (value: string) => void;
  /** 라벨 앞말 (예: "새 ") */
  labelPrefix?: string;
}

// 비밀번호 + 비밀번호 확인 (회원가입, 비밀번호 재설정)
// 입력을 시작한 뒤에만 오류를 보여준다
const PasswordFields = ({
  password,
  confirm,
  onPasswordChange,
  onConfirmChange,
  labelPrefix = "",
}: PasswordFieldsProps) => {
  const passwordError =
    password && !isPassword(password) ? VALIDATION_MESSAGE.PASSWORD : undefined;
  const confirmError =
    confirm && confirm !== password ? VALIDATION_MESSAGE.PASSWORD_CONFIRM : undefined;
  const confirmSuccess =
    confirm && !confirmError ? "비밀번호가 일치합니다." : undefined;

  return (
    <>
      <InputField
        label={`${labelPrefix}비밀번호`}
        type="password"
        placeholder="비밀번호를 입력해 주세요"
        autoComplete="new-password"
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        helperText="영문, 숫자, 특수문자 포함 8~16자"
        errorText={passwordError}
      />
      <InputField
        label={`${labelPrefix}비밀번호 확인`}
        type="password"
        placeholder="비밀번호를 한 번 더 입력해 주세요"
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => onConfirmChange(e.target.value)}
        errorText={confirmError}
        successText={confirmSuccess}
      />
    </>
  );
};

export default PasswordFields;
