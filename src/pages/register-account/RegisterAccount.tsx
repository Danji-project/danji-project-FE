import { useNavigate } from "react-router";
import SocialLogin from "@/components/auth/SocialLogin";
import Button from "@/components/common/button/Button";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import styles from "./RegisterAccount.module.scss";

// Figma: Join - 가입방법선택
const RegisterAccount = () => {
  const navigate = useNavigate();

  return (
    <PageLayout header={<Header title="회원가입" />}>
      <div className={styles["register-account"]}>
        <div className={styles["register-account__intro"]}>
          <h2 className={styles["register-account__title"]}>
            단지톡에 오신 것을
            <br />
            환영해요!
          </h2>
          <p className={styles["register-account__desc"]}>
            가입 방법을 선택해 주세요.
          </p>
        </div>

        <div className={styles["register-account__actions"]}>
          <Button onClick={() => navigate("/register-account/email")}>
            이메일로 가입하기
          </Button>
          <SocialLogin title="SNS 계정으로 시작하기" />
        </div>
      </div>
    </PageLayout>
  );
};

export default RegisterAccount;
