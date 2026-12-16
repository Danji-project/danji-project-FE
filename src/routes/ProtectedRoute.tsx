import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuthStore } from "@/stores/useAuthStore";

interface ProtectedRouteProps {
  element: ReactElement;
}

// 로그인이 필요한 화면. 로그인 후 원래 화면으로 돌아오도록 from을 넘긴다
const ProtectedRoute = ({ element }: ProtectedRouteProps) => {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const location = useLocation();

  if (!isLoggedIn) {
    return (
      <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
    );
  }

  return element;
};

export default ProtectedRoute;
