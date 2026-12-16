import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import PasswordFields from "@/components/auth/PasswordFields";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import { useResetPassword } from "@/hooks/useResetPassword";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import { isPassword } from "@/utils/validators";
import styles from "./ResetPassword.module.scss";

interface LocationState {
  email?: string;
}

// Figma: FindID - 재설정 / 일치·불일치 / 완료
// 비밀번호 찾기에서 이메일 인증을 마친 경우에만 들어올 수 있다 (state.email)
const ResetPassword = () => {
  const navigate = useNavigate();
  const email = (useLocation().state as LocationState | null)?.email;
  const resetPassword = useResetPassword();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [failMessage, setFailMessage] = useState<string | null>(null);

  if (!email) {
    return <Navigate to="/find-account?tab=password" replace />;
  }

  const canSubmit = isPassword(password) && password === confirm && !resetPassword.isPending;

  const handleSubmit = () => {
    if (!canSubmit) return;
    resetPassword.mutate(
      { email, password },
      {
        onSuccess: () => setDone(true),
        onError: (error) => setFailMessage(getErrorMessage(error)),
      }
    );
  };

  if (done) {
    return (
      <PageLayout
        footer={
          <BottomCta>
            <Button onClick={() => navigate("/login", { replace: true })}>로그인하러 가기</Button>
          </BottomCta>
        }
      >
        <ResultView
          title="비밀번호가 변경되었어요"
          description="새 비밀번호로 로그인해 주세요."
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      header={<Header title="비밀번호 재설정" />}
      footer={
        <BottomCta>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {resetPassword.isPending ? "변경 중..." : "비밀번호 변경"}
          </Button>
        </BottomCta>
      }
    >
      <form className={styles["reset-password"]} onSubmit={(e) => e.preventDefault()} noValidate>
        <p className={styles["reset-password__desc"]}>
          <strong>{email}</strong> 계정의 새 비밀번호를 입력해 주세요.
        </p>
        <PasswordFields
          labelPrefix="새 "
          password={password}
          confirm={confirm}
          onPasswordChange={setPassword}
          onConfirmChange={setConfirm}
        />
      </form>

      <Popup
        open={failMessage !== null}
        title="비밀번호를 바꾸지 못했습니다"
        onConfirm={() => setFailMessage(null)}
      >
        {failMessage}
      </Popup>
    </PageLayout>
  );
};

export default ResetPassword;
