import { useNavigate } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import ResultView from "@/components/common/result-view/ResultView";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";

// Figma `탈퇴` (완료). 로그인 없이 보이는 화면
const WithdrawComplete = () => {
  const navigate = useNavigate();

  return (
    <PageLayout
      header={<Header title="회원 탈퇴" showBack={false} />}
      footer={
        <BottomCta>
          <Button onClick={() => navigate("/", { replace: true })}>처음으로</Button>
        </BottomCta>
      }
    >
      <ResultView
        title="탈퇴가 완료되었어요"
        description={
          <>
            그동안 단지톡을 이용해 주셔서 감사합니다.
            <br />
            언제든 다시 찾아 주세요.
          </>
        }
      />
    </PageLayout>
  );
};

export default WithdrawComplete;
