import { useState } from "react";
import { useNavigate } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import Checkbox from "@/components/common/checkbox/Checkbox";
import InputField from "@/components/common/input-field/InputField";
import Popup from "@/components/common/popup/Popup";
import { useLogout } from "@/hooks/useLogout";
import { useDeleteAccount } from "@/hooks/useProfile";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import styles from "./Withdraw.module.scss";

const NOTICES = [
  "프로필, 내 단지 정보, 차량 정보가 모두 삭제되고 되돌릴 수 없어요.",
  "같은 이메일로 다시 가입해도 이전 정보는 복구되지 않아요.",
  "소셜 로그인으로 가입한 계정은 비밀번호가 없어 지금은 탈퇴할 수 없어요.",
];

// Figma `탈퇴진입`
const Withdraw = () => {
  const navigate = useNavigate();
  const deleteAccount = useDeleteAccount();
  const logout = useLogout();
  const [agreed, setAgreed] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canSubmit = agreed && password !== "" && !deleteAccount.isPending;

  const withdraw = () => {
    setConfirmOpen(false);
    deleteAccount.mutate(password, {
      onSuccess: () => {
        // 완료 화면은 로그인 없이 보이는 곳이라 먼저 이동한 뒤 로그인 상태·쿠키를 정리한다
        navigate("/withdraw-complete", { replace: true });
        logout.mutate();
      },
      onError: (e) => setErrorMessage(getErrorMessage(e)),
    });
  };

  return (
    <PageLayout
      header={<Header title="회원 탈퇴" />}
      footer={
        <BottomCta>
          <Button variant="dark" disabled={!canSubmit} onClick={() => setConfirmOpen(true)}>
            탈퇴하기
          </Button>
        </BottomCta>
      }
    >
      <div className={styles["withdraw"]}>
        <h2 className={styles["withdraw__title"]}>
          탈퇴하기 전에
          <br />
          아래 내용을 확인해 주세요
        </h2>
        <ul className={styles["withdraw__notices"]}>
          {NOTICES.map((notice) => (
            <li key={notice}>{notice}</li>
          ))}
        </ul>

        <Checkbox checked={agreed} onChange={setAgreed}>
          안내 사항을 모두 확인했어요
        </Checkbox>

        <InputField
          label="비밀번호 확인"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          placeholder="현재 비밀번호를 입력해 주세요"
        />
      </div>

      <Popup
        open={confirmOpen}
        title="정말 탈퇴할까요?"
        cancelText="취소"
        confirmText="탈퇴"
        onClose={() => setConfirmOpen(false)}
        onConfirm={withdraw}
      >
        탈퇴하면 계정 정보를 되돌릴 수 없어요.
      </Popup>

      <Popup
        open={errorMessage !== null}
        title="탈퇴하지 못했어요"
        onConfirm={() => setErrorMessage(null)}
      >
        {errorMessage}
      </Popup>
    </PageLayout>
  );
};

export default Withdraw;
