import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import ResultView from "@/components/common/result-view/ResultView";
import { useOAuthExchange } from "@/hooks/useOAuthExchange";
import PageLayout from "@/layouts/PageLayout";

// 소셜 로그인 성공 후 백엔드가 보내는 곳: /oauth/redirect?status=success&social-code=<uuid>
// 코드를 쿠키로 교환한 뒤 홈으로 이동한다
const OAuthRedirect = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const exchange = useOAuthExchange();
  const requested = useRef(false); // StrictMode에서 두 번 요청하지 않도록

  const code = searchParams.get("social-code");
  const isValid = searchParams.get("status") === "success" && Boolean(code);

  useEffect(() => {
    if (!isValid || !code || requested.current) return;
    requested.current = true;
    exchange.mutate(code, {
      onSuccess: () => navigate("/", { replace: true }),
    });
  }, [isValid, code, exchange, navigate]);

  if (isValid && !exchange.isError) {
    return (
      <PageLayout>
        <ResultView title="로그인 중이에요" description="잠시만 기다려 주세요." />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      footer={
        <BottomCta>
          <Button onClick={() => navigate("/login", { replace: true })}>로그인으로 돌아가기</Button>
        </BottomCta>
      }
    >
      <ResultView
        tone="error"
        title="소셜 로그인에 실패했어요"
        description={"인증 시간이 지났거나 요청이 올바르지 않습니다.\n다시 시도해 주세요."}
      />
    </PageLayout>
  );
};

export default OAuthRedirect;
