import { Navigate, Route, Routes } from "react-router";
import UiPreview from "@/pages/ui-preview/UiPreview";

// 화면 라우트는 3단계(인증)부터 추가한다.
// 지금은 공통 컴포넌트 확인용 /ui 화면만 있다.
const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/ui" replace />} />
      <Route path="/ui" element={<UiPreview />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
