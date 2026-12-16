import { useState } from "react";
import { useNavigate } from "react-router";
import EmailVerification from "@/components/auth/EmailVerification";
import PasswordFields from "@/components/auth/PasswordFields";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import InputField from "@/components/common/input-field/InputField";
import Popup from "@/components/common/popup/Popup";
import { useSignUp } from "@/hooks/useSignUp";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import {
  VALIDATION_MESSAGE,
  isName,
  isNickname,
  isPassword,
  isPhoneNumber,
  onlyDigits,
} from "@/utils/validators";
import styles from "./RegisterEmail.module.scss";

// Figma: Join - 이메일 가입 진입 / 이메일 인증 / 이메일 중복 / 중복확인팝업 / 인증번호 입력·확인
const RegisterEmail = () => {
  const navigate = useNavigate();
  const signUp = useSignUp();

  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneError, setPhoneError] = useState<string>();
  const [failMessage, setFailMessage] = useState<string | null>(null);

  const canSubmit =
    verifiedEmail !== null &&
    isPassword(password) &&
    password === passwordConfirm &&
    isName(name) &&
    isNickname(nickname) &&
    isPhoneNumber(phoneNumber) &&
    !signUp.isPending;

  const handleSubmit = () => {
    if (!canSubmit || !verifiedEmail) return;

    signUp.mutate(
      {
        email: verifiedEmail,
        password,
        name: name.trim(),
        nickname: nickname.trim(),
        phoneNumber,
      },
      {
        onSuccess: () => navigate("/register-success", { replace: true }),
        onError: (error) => {
          // 409: 이메일 중복 또는 이미 가입한 번호
          if (getErrorStatus(error) === 409 && getErrorMessage(error).includes("번호")) {
            setPhoneError("이미 가입된 휴대폰 번호입니다.");
            return;
          }
          setFailMessage(getErrorMessage(error));
        },
      }
    );
  };

  return (
    <PageLayout
      header={<Header title="회원가입" />}
      footer={
        <BottomCta>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {signUp.isPending ? "가입 중..." : "가입하기"}
          </Button>
        </BottomCta>
      }
    >
      <form
        className={styles["register-email"]}
        onSubmit={(e) => e.preventDefault()}
        noValidate
      >
        <EmailVerification type="SIGN_UP" onVerified={setVerifiedEmail} />
        <PasswordFields
          password={password}
          confirm={passwordConfirm}
          onPasswordChange={setPassword}
          onConfirmChange={setPasswordConfirm}
        />
        <InputField
          label="이름"
          placeholder="이름을 입력해 주세요"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          errorText={name && !isName(name) ? VALIDATION_MESSAGE.NAME : undefined}
        />
        <InputField
          label="닉네임"
          placeholder="단지에서 사용할 닉네임"
          autoComplete="nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          errorText={nickname && !isNickname(nickname) ? VALIDATION_MESSAGE.NICKNAME : undefined}
        />
        <InputField
          label="휴대폰 번호"
          type="tel"
          inputMode="numeric"
          placeholder="'-' 없이 숫자만 입력"
          autoComplete="tel"
          maxLength={11}
          value={phoneNumber}
          onChange={(e) => {
            setPhoneNumber(onlyDigits(e.target.value));
            setPhoneError(undefined);
          }}
          errorText={
            phoneError ??
            (phoneNumber && !isPhoneNumber(phoneNumber) ? VALIDATION_MESSAGE.PHONE : undefined)
          }
        />
      </form>

      <Popup
        open={failMessage !== null}
        title="회원가입에 실패했습니다"
        onConfirm={() => setFailMessage(null)}
      >
        {failMessage}
      </Popup>
    </PageLayout>
  );
};

export default RegisterEmail;
