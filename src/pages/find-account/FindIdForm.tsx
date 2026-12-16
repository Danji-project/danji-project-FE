import { useState } from "react";
import { useNavigate } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import InputField from "@/components/common/input-field/InputField";
import { useFindId } from "@/hooks/useFindId";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import { VALIDATION_MESSAGE, isName, isPhoneNumber, onlyDigits } from "@/utils/validators";
import styles from "./FindAccount.module.scss";

// Figma: FindID 입력 / 회원정보없음 / 아이디찾기 완료
const FindIdForm = () => {
  const navigate = useNavigate();
  const findId = useFindId();

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState<string>();
  const [foundId, setFoundId] = useState<string | null>(null);

  const canSubmit = isName(name) && isPhoneNumber(phoneNumber) && !findId.isPending;

  const handleSubmit = () => {
    if (!canSubmit) return;
    findId.mutate(
      { name: name.trim(), phoneNumber },
      {
        onSuccess: setFoundId,
        onError: (err) =>
          setError(
            getErrorStatus(err) === 404
              ? "입력하신 정보와 일치하는 회원이 없습니다."
              : getErrorMessage(err)
          ),
      }
    );
  };

  if (foundId) {
    return (
      <>
        <div className={styles["find-account"]}>
          <div className={styles["find-account__result"]} role="status">
            <span className={styles["find-account__result-label"]}>회원님의 아이디는</span>
            <strong className={styles["find-account__result-value"]}>{foundId}</strong>
            <span className={styles["find-account__result-label"]}>입니다.</span>
          </div>
        </div>
        <BottomCta>
          <Button onClick={() => navigate("/login", { replace: true })}>로그인</Button>
          <Button
            variant="outline"
            onClick={() => navigate("/find-account?tab=password", { replace: true })}
          >
            비밀번호 찾기
          </Button>
        </BottomCta>
      </>
    );
  }

  const clearError = () => setError(undefined);

  return (
    <>
      <form
        className={styles["find-account"]}
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        noValidate
      >
        <p className={styles["find-account__desc"]}>
          가입할 때 입력한 이름과 휴대폰 번호를 입력해 주세요.
        </p>
        <InputField
          label="이름"
          placeholder="이름을 입력해 주세요"
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearError();
          }}
          errorText={name && !isName(name) ? VALIDATION_MESSAGE.NAME : undefined}
          invalid={Boolean(error)}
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
            clearError();
          }}
          errorText={
            error ??
            (phoneNumber && !isPhoneNumber(phoneNumber) ? VALIDATION_MESSAGE.PHONE : undefined)
          }
        />
      </form>
      <BottomCta>
        <Button onClick={handleSubmit} disabled={!canSubmit}>
          {findId.isPending ? "찾는 중..." : "아이디 찾기"}
        </Button>
      </BottomCta>
    </>
  );
};

export default FindIdForm;
