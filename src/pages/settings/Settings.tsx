import { IoChevronForward } from "react-icons/io5";
import { Link, useNavigate } from "react-router";
import { useLogout } from "@/hooks/useLogout";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import styles from "./Settings.module.scss";

const SECTIONS = [
  {
    title: "계정",
    items: [
      { label: "프로필 수정", to: "/my-page/profile" },
      { label: "비밀번호 변경", to: "/my-page/profile" },
      { label: "내 단지 관리", to: "/apart-setting" },
    ],
  },
  {
    title: "활동",
    items: [
      { label: "즐겨찾기", to: "/bookmarks" },
      { label: "시설 예약 내역", to: "/my-reservations" },
      { label: "방문 차량", to: "/visitor-car" },
      { label: "채팅·대화 요청", to: "/chatting" },
    ],
  },
];

// Figma `설정`
const Settings = () => {
  const navigate = useNavigate();
  const logout = useLogout();

  return (
    <PageLayout padded={false} header={<Header title="설정" />}>
      <div className={styles["settings"]}>
        {SECTIONS.map((section) => (
          <section key={section.title} className={styles["settings__section"]}>
            <h2 className={styles["settings__title"]}>{section.title}</h2>
            <ul>
              {section.items.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={styles["settings__item"]}>
                    {item.label}
                    <IoChevronForward aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className={styles["settings__section"]}>
          <h2 className={styles["settings__title"]}>기타</h2>
          <ul>
            <li>
              <button
                type="button"
                className={styles["settings__item"]}
                disabled={logout.isPending}
                onClick={() =>
                  logout.mutate(undefined, { onSettled: () => navigate("/", { replace: true }) })
                }
              >
                로그아웃
              </button>
            </li>
            <li>
              <Link to="/settings/withdraw" className={styles["settings__item--muted"]}>
                회원 탈퇴
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </PageLayout>
  );
};

export default Settings;
