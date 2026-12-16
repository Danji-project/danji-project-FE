import { Navigate, Route, Routes } from "react-router";
import ApartDetailLayout from "@/pages/apart-detail/ApartDetailLayout";
import ApartInfoTab from "@/pages/apart-detail/ApartInfoTab";
import CommunityTab from "@/pages/apart-detail/CommunityTab";
import FacilityTab from "@/pages/apart-detail/FacilityTab";
import ApartSetting from "@/pages/apart-setting/ApartSetting";
import Bookmarks from "@/pages/bookmarks/Bookmarks";
import ChatHome from "@/pages/chat-home/ChatHome";
import ChatRoom from "@/pages/chat-room/ChatRoom";
import FacilityDetail from "@/pages/facility-detail/FacilityDetail";
import FacilityReserve from "@/pages/facility-reserve/FacilityReserve";
import FeedDetail from "@/pages/feed-detail/FeedDetail";
import FeedWrite from "@/pages/feed-write/FeedWrite";
import FindAccount from "@/pages/find-account/FindAccount";
import LoginPage from "@/pages/login/LoginPage";
import MainPage from "@/pages/main/MainPage";
import MyPage from "@/pages/my-page/MyPage";
import MyReservations from "@/pages/my-reservations/MyReservations";
import OAuthRedirect from "@/pages/oauth-redirect/OAuthRedirect";
import ProfileEdit from "@/pages/profile-edit/ProfileEdit";
import RegisterAccount from "@/pages/register-account/RegisterAccount";
import RegisterEmail from "@/pages/register-email/RegisterEmail";
import RegisterSuccess from "@/pages/register-success/RegisterSuccess";
import ReservationDetail from "@/pages/reservation-detail/ReservationDetail";
import ResetPassword from "@/pages/reset-password/ResetPassword";
import SearchInit from "@/pages/search-init/SearchInit";
import SearchResult from "@/pages/search-result/SearchResult";
import Settings from "@/pages/settings/Settings";
import UiPreview from "@/pages/ui-preview/UiPreview";
import VisitorCarDetail from "@/pages/visitor-car-detail/VisitorCarDetail";
import VisitorCarForm from "@/pages/visitor-car-form/VisitorCarForm";
import VisitorCars from "@/pages/visitor-cars/VisitorCars";
import Withdraw from "@/pages/withdraw/Withdraw";
import WithdrawComplete from "@/pages/withdraw-complete/WithdrawComplete";
import AuthRoutes from "./AuthRoutes";
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>
      {/* 로그인 여부와 관계없이 볼 수 있는 화면 */}
      <Route path="/" element={<MainPage />} />
      <Route path="/search" element={<Navigate to="/search/search-init" replace />} />
      <Route path="/search/search-init" element={<SearchInit />} />
      <Route path="/search/result" element={<SearchResult />} />

      {/* 단지상세: 탭마다 하위 라우트 */}
      <Route path="/apart-info/:apartmentId" element={<ApartDetailLayout />}>
        <Route index element={<ApartInfoTab />} />
        <Route path="community" element={<CommunityTab key="community" />} />
        <Route path="facility" element={<FacilityTab />} />
        <Route path="notice" element={<CommunityTab key="notice" feedType="NOTICE" />} />
      </Route>

      <Route path="/apart-info/:apartmentId/facility/:facilityId" element={<FacilityDetail />} />
      <Route
        path="/apart-info/:apartmentId/facility/:facilityId/reserve"
        element={<ProtectedRoute element={<FacilityReserve />} />}
      />
      <Route path="/my-reservations" element={<ProtectedRoute element={<MyReservations />} />} />
      <Route path="/visitor-car" element={<ProtectedRoute element={<VisitorCars />} />} />
      <Route path="/visitor-car/new" element={<ProtectedRoute element={<VisitorCarForm />} />} />
      <Route path="/visitor-car/:carId" element={<ProtectedRoute element={<VisitorCarDetail />} />} />
      <Route
        path="/my-reservations/:reservationId"
        element={<ProtectedRoute element={<ReservationDetail />} />}
      />

      {/* 로그인 필요 (상세·댓글은 서버가 로그인 사용자 기준으로 응답) */}
      <Route
        path="/apart-info/:apartmentId/detail/:feedId"
        element={<ProtectedRoute element={<FeedDetail />} />}
      />
      <Route
        path="/apart-info/:apartmentId/write"
        element={<ProtectedRoute element={<FeedWrite />} />}
      />
      <Route
        path="/apart-info/:apartmentId/write/:feedId"
        element={<ProtectedRoute element={<FeedWrite />} />}
      />
      {/* 단지 id 없이 여는 글 (즐겨찾기 목록 등) */}
      <Route path="/feeds/:feedId" element={<ProtectedRoute element={<FeedDetail />} />} />
      <Route path="/feeds/:feedId/edit" element={<ProtectedRoute element={<FeedWrite />} />} />
      <Route path="/chatting" element={<ProtectedRoute element={<ChatHome />} />} />
      <Route path="/chatting/room/:roomId" element={<ProtectedRoute element={<ChatRoom />} />} />
      <Route path="/my-page" element={<ProtectedRoute element={<MyPage />} />} />
      <Route path="/my-page/profile" element={<ProtectedRoute element={<ProfileEdit />} />} />
      <Route path="/apart-setting" element={<ProtectedRoute element={<ApartSetting />} />} />
      <Route path="/bookmarks" element={<ProtectedRoute element={<Bookmarks />} />} />
      <Route path="/settings" element={<ProtectedRoute element={<Settings />} />} />
      <Route path="/settings/withdraw" element={<ProtectedRoute element={<Withdraw />} />} />
      {/* 탈퇴 직후 로그아웃 상태에서 보는 화면 */}
      <Route path="/withdraw-complete" element={<WithdrawComplete />} />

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
