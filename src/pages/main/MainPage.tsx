import { Navigate } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import ResultView from "@/components/common/result-view/ResultView";
import { useLogout } from "@/hooks/useLogout";
import PageLayout from "@/layouts/PageLayout";
import { useAuthStore } from "@/stores/useAuthStore";

// 임시 메인 화면. 4단계(메인·검색)에서 Figma `Main` 디자인으로 교체한다
const MainPage = () => {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const logout = useLogout();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return (
    <PageLayout
      footer={
        <BottomCta>
          <Button variant="outline" onClick={() => logout.mutate()} disabled={logout.isPending}>
            로그아웃
          </Button>
        </BottomCta>
      }
    >
      <ResultView title="로그인되었어요" description="메인 화면은 준비 중입니다." />
    </PageLayout>
  );
};

export default MainPage;
