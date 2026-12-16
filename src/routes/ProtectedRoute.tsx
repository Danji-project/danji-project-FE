import type { ReactElement } from "react";
import { Navigate } from "react-router";

interface ProtectedRouteProps {
  element: ReactElement;
}

// 로그인 여부 플래그만 확인한다 (인증 자체는 쿠키)
const ProtectedRoute = ({ element }: ProtectedRouteProps) => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return element;
};

export default ProtectedRoute;
