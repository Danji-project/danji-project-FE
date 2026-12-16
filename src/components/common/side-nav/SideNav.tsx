import { useId } from "react";
import { IoChevronForward, IoClose, IoPersonCircle } from "react-icons/io5";
import { useNavigate } from "react-router";
import Portal from "@/components/common/portal/Portal";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { useLogout } from "@/hooks/useLogout";
import { useMyInfo } from "@/hooks/useMyInfo";
import styles from "./SideNav.module.scss";

interface SideNavProps {
  open: boolean;
  onClose: () => void;
}

interface MenuItem {
  label: string;
  /** 내 단지 기준 경로면 apartmentId를 받는다. 단지가 없으면 단지 등록으로 보낸다 */
  to: string | ((apartmentId: number) => string);
}

// 메뉴 경로 중 아직 없는 화면은 이후 단계에서 라우트를 추가한다 (IMPLEMENTATION_PLAN §2)
const MENU: MenuItem[] = [
  { label: "단지 정보", to: (id) => `/apart-info/${id}` },
  { label: "커뮤니티", to: (id) => `/apart-info/${id}/community` },
  { label: "시설 정보", to: (id) => `/apart-info/${id}/facility` },
  { label: "채팅", to: "/chatting" },
  { label: "즐겨찾기", to: "/bookmarks" },
  { label: "방문차량", to: "/visitor-car" },
  { label: "마이페이지", to: "/my-page" },
  { label: "설정", to: "/settings" },
];

const APART_SETTING_PATH = "/apart-setting";

// Figma `side navigation` (메뉴 클릭, 폭 245). 기기 화면 오른쪽에서 열린다
const SideNav = ({ open, onClose }: SideNavProps) => {
  const titleId = useId();
  const navigate = useNavigate();
  const logout = useLogout();
  const { data: me } = useMyInfo(open);

  useEscapeKey(open, onClose);

  if (!open) return null;

  const go = (item: MenuItem) => {
    onClose();
    if (typeof item.to === "string") navigate(item.to);
    else navigate(me?.apartmentId ? item.to(me.apartmentId) : APART_SETTING_PATH);
  };

  const handleLogout = () => {
    onClose();
    logout.mutate(undefined, { onSettled: () => navigate("/", { replace: true }) });
  };

  return (
    <Portal>
      <div className={styles["side-nav__dim"]} onClick={onClose}>
        <nav
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={styles["side-nav"]}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles["side-nav__top"]}>
            <h2 id={titleId} className={styles["side-nav__title"]}>
              메뉴
            </h2>
            <button
              type="button"
              className={styles["side-nav__close"]}
              onClick={onClose}
              aria-label="메뉴 닫기"
            >
              <IoClose />
            </button>
          </div>

          <div className={styles["side-nav__profile"]}>
            {me?.fileId ? (
              <img className={styles["side-nav__avatar"]} src={me.fileId} alt="" />
            ) : (
              <IoPersonCircle className={styles["side-nav__avatar"]} aria-hidden="true" />
            )}
            <div className={styles["side-nav__profile-text"]}>
              <strong className={styles["side-nav__nickname"]}>
                {me ? `${me.nickname}님` : "\u00a0"}
              </strong>
              {me &&
                (me.apartmentName ? (
                  <span className={styles["side-nav__apart"]}>{me.apartmentName}</span>
                ) : (
                  <button
                    type="button"
                    className={styles["side-nav__apart-register"]}
                    onClick={() => {
                      onClose();
                      navigate(APART_SETTING_PATH);
                    }}
                  >
                    내 단지 등록하기
                  </button>
                ))}
            </div>
          </div>

          <ul className={styles["side-nav__list"]}>
            {MENU.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  className={styles["side-nav__item"]}
                  onClick={() => go(item)}
                >
                  {item.label}
                  <IoChevronForward aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className={styles["side-nav__logout"]}
            onClick={handleLogout}
            disabled={logout.isPending}
          >
            로그아웃
          </button>
        </nav>
      </div>
    </Portal>
  );
};

export default SideNav;
