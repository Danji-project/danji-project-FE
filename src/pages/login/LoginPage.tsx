import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import SocialLogin from "@/components/auth/SocialLogin";
import Button from "@/components/common/button/Button";
import Checkbox from "@/components/common/checkbox/Checkbox";
import InputField from "@/components/common/input-field/InputField";
import { useLogin } from "@/hooks/useLogin";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import styles from "./LoginPage.module.scss";

// 아이디(이메일)만 저장. 비밀번호는 저장하지 않는다
const SAVED_ID_KEY = "savedLoginId";

interface LocationState {
  from?: string;
}

// Figma: Login - 진입 / 입력중 / 에러 / 입력완료 / 비밀번호 open
const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from ?? "/";

  const [loginId, setLoginId] = useState(() => localStorage.getItem(SAVED_ID_KEY) ?? "");
  const [password, setPassword] = useState("");
  const [saveId, setSaveId] = useState(() => localStorage.getItem(SAVED_ID_KEY) !== null);
  const [error, setError] = useState<string>();

  const login = useLogin();
  const canSubmit = loginId.trim() !== "" && password !== "" && !login.isPending;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;

    login.mutate(
      { loginId: loginId.trim(), password },
      {
        onSuccess: () => {
          if (saveId) localStorage.setItem(SAVED_ID_KEY, loginId.trim());
          else localStorage.removeItem(SAVED_ID_KEY);
          navigate(from, { replace: true });
        },
        onError: (err) => {
          setError(
            getErrorStatus(err) === 400
              ? "아이디 또는 비밀번호가 올바르지 않습니다."
              : getErrorMessage(err)
          );
        },
      }
    );
  };

  return (
    <PageLayout>
      <div className={styles["login"]}>
        <div className={styles["login__brand"]}>
          <img src="/logo-danji.png" alt="" className={styles["login__logo"]} />
          <h1 className={styles["login__title"]}>단지톡</h1>
          <p className={styles["login__slogan"]}>우리 단지 이웃과 더 가까이</p>
        </div>

        <form className={styles["login__form"]} onSubmit={handleSubmit} noValidate>
          <InputField
            label="아이디"
            type="email"
            placeholder="이메일을 입력해 주세요"
            autoComplete="username"
            value={loginId}
            onChange={(e) => {
              setLoginId(e.target.value);
              setError(undefined);
            }}
            invalid={Boolean(error)}
          />
          <InputField
            label="비밀번호"
            type="password"
            placeholder="비밀번호를 입력해 주세요"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(undefined);
            }}
            errorText={error}
          />
          <Checkbox checked={saveId} onChange={setSaveId}>
            아이디 저장
          </Checkbox>
          <Button type="submit" disabled={!canSubmit}>
            {login.isPending ? "로그인 중..." : "로그인"}
          </Button>
        </form>

        <nav className={styles["login__links"]} aria-label="계정">
          <Link to="/find-account">아이디 찾기</Link>
          <Link to="/find-account?tab=password">비밀번호 찾기</Link>
          <Link to="/register-account">회원가입</Link>
        </nav>

        <SocialLogin />
      </div>
    </PageLayout>
  );
};

export default LoginPage;
