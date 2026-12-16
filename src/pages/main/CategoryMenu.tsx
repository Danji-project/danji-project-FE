import type { IconType } from "react-icons";
import {
  IoBusinessOutline,
  IoCalendarOutline,
  IoCarOutline,
  IoChatbubblesOutline,
} from "react-icons/io5";
import { useNavigate } from "react-router";
import styles from "./CategoryMenu.module.scss";

interface Category {
  label: string;
  icon: IconType;
  /** 내 단지 기준 경로 */
  to: (apartmentId: number) => string;
}

const CATEGORIES: Category[] = [
  { label: "단지 정보", icon: IoBusinessOutline, to: (id) => `/apart-info/${id}` },
  { label: "커뮤니티", icon: IoChatbubblesOutline, to: (id) => `/apart-info/${id}/community` },
  { label: "시설 예약", icon: IoCalendarOutline, to: (id) => `/apart-info/${id}/facility` },
  { label: "방문차량", icon: IoCarOutline, to: () => "/visitor-car" },
];

interface CategoryMenuProps {
  isLoggedIn: boolean;
  /** 등록한 내 단지. 없으면 단지 등록 화면으로 보낸다 */
  apartmentId: number | null | undefined;
}

// 메인 카테고리 카드 (글래스 효과). 비로그인이면 로그인으로
const CategoryMenu = ({ isLoggedIn, apartmentId }: CategoryMenuProps) => {
  const navigate = useNavigate();

  const handleClick = (category: Category) => {
    if (!isLoggedIn) navigate("/login", { state: { from: "/" } });
    else if (!apartmentId) navigate("/apart-setting");
    else navigate(category.to(apartmentId));
  };

  return (
    <ul className={styles["category-menu"]}>
      {CATEGORIES.map((category) => (
        <li key={category.label}>
          <button
            type="button"
            className={styles["category-menu__card"]}
            onClick={() => handleClick(category)}
          >
            <category.icon className={styles["category-menu__icon"]} aria-hidden="true" />
            {category.label}
          </button>
        </li>
      ))}
    </ul>
  );
};

export default CategoryMenu;
