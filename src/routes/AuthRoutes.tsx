import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "@/stores/useAuthStore";

// 비로그인 전용 화면(로그인·회원가입·계정 찾기)의 레이아웃 라우트.
// 이미 로그인했으면 홈으로 보낸다
const AuthRoutes = () => {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AuthRoutes;
