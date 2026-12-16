import { useNavigate } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import ResultView from "@/components/common/result-view/ResultView";
import PageLayout from "@/layouts/PageLayout";

// 회원가입 완료
const RegisterSuccess = () => {
  const navigate = useNavigate();

  return (
    <PageLayout
      footer={
        <BottomCta>
          <Button onClick={() => navigate("/login", { replace: true })}>
            로그인하러 가기
          </Button>
        </BottomCta>
      }
    >
      <ResultView
        title="가입이 완료되었어요"
        description="로그인하고 우리 단지 이웃들을 만나 보세요."
      />
    </PageLayout>
  );
};

export default RegisterSuccess;
