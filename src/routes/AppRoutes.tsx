import { Navigate, Route, Routes } from "react-router";
import FindAccount from "@/pages/find-account/FindAccount";
import LoginPage from "@/pages/login/LoginPage";
import MainPage from "@/pages/main/MainPage";
import OAuthRedirect from "@/pages/oauth-redirect/OAuthRedirect";
import RegisterAccount from "@/pages/register-account/RegisterAccount";
import RegisterEmail from "@/pages/register-email/RegisterEmail";
import RegisterSuccess from "@/pages/register-success/RegisterSuccess";
import ResetPassword from "@/pages/reset-password/ResetPassword";
import SearchInit from "@/pages/search-init/SearchInit";
import SearchResult from "@/pages/search-result/SearchResult";
import UiPreview from "@/pages/ui-preview/UiPreview";
import AuthRoutes from "./AuthRoutes";

const AppRoutes = () => {
  return (
    <Routes>
      {/* 로그인 여부와 관계없이 볼 수 있는 화면 */}
      <Route path="/" element={<MainPage />} />
      <Route path="/search" element={<Navigate to="/search/search-init" replace />} />
      <Route path="/search/search-init" element={<SearchInit />} />
      <Route path="/search/result" element={<SearchResult />} />

      {/* 비로그인 전용 */}
      <Route element={<AuthRoutes />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register-account" element={<RegisterAccount />} />
        <Route path="/register-account/email" element={<RegisterEmail />} />
        <Route path="/register-success" element={<RegisterSuccess />} />
        <Route path="/find-account" element={<FindAccount />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/oauth/redirect" element={<OAuthRedirect />} />
      </Route>

      {/* 공통 컴포넌트 확인용 (개발 환경에서만) */}
      {import.meta.env.DEV && <Route path="/ui" element={<UiPreview />} />}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
