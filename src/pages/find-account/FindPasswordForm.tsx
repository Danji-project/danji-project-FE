import { useState } from "react";
import { useNavigate } from "react-router";
import EmailVerification from "@/components/auth/EmailVerification";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import styles from "./FindAccount.module.scss";

// Figma: FindID - 비밀번호 찾기 / 이메일 입력 / 인증번호 전송·입력·확인
const FindPasswordForm = () => {
  const navigate = useNavigate();
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);

  return (
    <>
      <form className={styles["find-account"]} onSubmit={(e) => e.preventDefault()} noValidate>
        <p className={styles["find-account__desc"]}>
          가입한 이메일로 인증번호를 보내 드려요.
          <br />
          인증 후 비밀번호를 새로 설정할 수 있어요.
        </p>
        <EmailVerification type="FIND_PASSWORD" onVerified={setVerifiedEmail} />
      </form>
      <BottomCta>
        <Button
          disabled={verifiedEmail === null}
          onClick={() =>
            navigate("/reset-password", { replace: true, state: { email: verifiedEmail } })
          }
        >
          다음
        </Button>
      </BottomCta>
    </>
  );
};

export default FindPasswordForm;
