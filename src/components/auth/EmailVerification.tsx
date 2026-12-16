import { useState } from "react";
import type { MailType } from "@/api/types";
import Button from "@/components/common/button/Button";
import InputField from "@/components/common/input-field/InputField";
import Popup from "@/components/common/popup/Popup";
import { useCheckEmail } from "@/hooks/useCheckEmail";
import { useCountdown } from "@/hooks/useCountdown";
import { MAIL_CODE_TTL_SECONDS, useSendMailCode, useVerifyMailCode } from "@/hooks/useMailCode";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import { VALIDATION_MESSAGE, isCertificationCode, isEmail, onlyDigits } from "@/utils/validators";
import styles from "./EmailVerification.module.scss";

interface EmailVerificationProps {
  /** SIGN_UP: 중복확인 → 인증 / FIND_PASSWORD: 바로 인증 */
  type: MailType;
  /** 인증이 끝나면 호출 */
  onVerified: (email: string) => void;
}

interface PopupState {
  title: string;
  body?: string;
}

// 이메일 입력 → (가입이면 중복확인) → 인증번호 전송 → 인증번호 확인
// Figma: Join 이메일 인증·중복확인 팝업·인증번호 입력, FindID 비밀번호 찾기 인증번호 전송·입력
const EmailVerification = ({ type, onVerified }: EmailVerificationProps) => {
  const [email, setEmail] = useState("");
  const [isAvailable, setIsAvailable] = useState(false); // 중복확인 통과 (SIGN_UP)
  const [emailError, setEmailError] = useState<string>();
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string>();
  const [isVerified, setIsVerified] = useState(false);
  const [popup, setPopup] = useState<PopupState | null>(null);

  const checkEmail = useCheckEmail();
  const sendCode = useSendMailCode();
  const verifyCode = useVerifyMailCode();
  const timer = useCountdown(MAIL_CODE_TTL_SECONDS);

  const needsDuplicateCheck = type === "SIGN_UP";
  const canSend = isEmail(email) && (!needsDuplicateCheck || isAvailable);
  const isExpired = isCodeSent && !timer.isRunning && !isVerified;

  const handleEmailChange = (value: string) => {
    // 이메일을 바꾸면 처음부터 다시
    setEmail(value);
    setIsAvailable(false);
    setIsCodeSent(false);
    setCode("");
    setCodeError(undefined);
    setEmailError(value && !isEmail(value) ? VALIDATION_MESSAGE.EMAIL : undefined);
    timer.stop();
  };

  const handleCheckDuplicate = () => {
    checkEmail.mutate(email.trim(), {
      onSuccess: () => {
        setIsAvailable(true);
        setPopup({ title: "사용 가능한 이메일입니다" });
      },
      onError: (error) => {
        const duplicated = getErrorStatus(error) === 409;
        setEmailError(duplicated ? "이미 가입된 이메일입니다." : getErrorMessage(error));
        setPopup({
          title: duplicated ? "사용할 수 없는 이메일입니다" : "중복확인에 실패했습니다",
          body: duplicated ? "이미 가입된 이메일입니다.\n다른 이메일을 입력해 주세요." : getErrorMessage(error),
        });
      },
    });
  };

  const handleSendCode = () => {
    sendCode.mutate(
      { email: email.trim(), type },
      {
        onSuccess: () => {
          setIsCodeSent(true);
          setCode("");
          setCodeError(undefined);
          timer.start();
        },
        onError: (error) => {
          const status = getErrorStatus(error);
          if (status === 404) setEmailError("가입되지 않은 이메일입니다.");
          else if (status === 409) setEmailError("이미 가입된 이메일입니다.");
          else setPopup({ title: "인증번호 전송에 실패했습니다", body: getErrorMessage(error) });
        },
      }
    );
  };

  const handleVerify = () => {
    verifyCode.mutate(
      { email: email.trim(), code },
      {
        onSuccess: () => {
          setIsVerified(true);
          timer.stop();
          onVerified(email.trim());
        },
        onError: () => setCodeError("인증번호가 일치하지 않습니다."),
      }
    );
  };

  const emailSuccess = isVerified
    ? undefined
    : needsDuplicateCheck && isAvailable
      ? "사용 가능한 이메일입니다."
      : undefined;

  const codeMessage = isVerified
    ? { successText: "이메일 인증이 완료되었습니다." }
    : isExpired
      ? { errorText: "인증 시간이 만료되었습니다. 인증번호를 다시 받아 주세요." }
      : { errorText: codeError, helperText: `남은 시간 ${timer.label}` };

  return (
    <div className={styles["email-verification"]}>
      <InputField
        label="이메일"
        type="email"
        placeholder="이메일을 입력해 주세요"
        autoComplete="email"
        value={email}
        onChange={(e) => handleEmailChange(e.target.value)}
        disabled={isVerified}
        errorText={emailError}
        successText={emailSuccess}
        rightSlot={
          needsDuplicateCheck ? (
            <Button
              variant="secondary"
              fullWidth={false}
              onClick={handleCheckDuplicate}
              disabled={!isEmail(email) || isAvailable || checkEmail.isPending}
            >
              중복확인
            </Button>
          ) : (
            <Button
              variant="secondary"
              fullWidth={false}
              onClick={handleSendCode}
              disabled={!canSend || isVerified || sendCode.isPending}
            >
              {isCodeSent ? "재전송" : "인증요청"}
            </Button>
          )
        }
      />

      {needsDuplicateCheck && isAvailable && !isVerified && (
        <Button size="m" variant="outline" onClick={handleSendCode} disabled={sendCode.isPending}>
          {isCodeSent ? "인증번호 재전송" : "인증번호 전송"}
        </Button>
      )}

      {isCodeSent && (
        <InputField
          label="인증번호"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="인증번호 6자리"
          maxLength={6}
          value={code}
          onChange={(e) => {
            setCode(onlyDigits(e.target.value));
            setCodeError(undefined);
          }}
          disabled={isVerified || isExpired}
          {...codeMessage}
          rightSlot={
            <Button
              variant="secondary"
              fullWidth={false}
              onClick={handleVerify}
              disabled={!isCertificationCode(code) || isVerified || isExpired || verifyCode.isPending}
            >
              확인
            </Button>
          }
        />
      )}

      <Popup open={popup !== null} title={popup?.title ?? ""} onConfirm={() => setPopup(null)}>
        {popup?.body}
      </Popup>
    </div>
  );
};

export default EmailVerification;
