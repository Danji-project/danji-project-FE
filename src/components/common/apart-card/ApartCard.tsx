import { useState } from "react";
import { IoBookmark, IoBookmarkOutline, IoBusiness, IoLocationSharp } from "react-icons/io5";
import { Link, useLocation, useNavigate } from "react-router";
import type { ApartmentSummary } from "@/api/types";
import { useToggleApartmentBookmark } from "@/hooks/useBookmark";
import { useAuthStore } from "@/stores/useAuthStore";
import { cx } from "@/utils/cx";
import styles from "./ApartCard.module.scss";

interface ApartCardProps {
  apartment: ApartmentSummary;
  /** 즐겨찾기 버튼 표시 (isBookmarked가 있는 응답에서만) */
  bookmarkable?: boolean;
}

// Figma 홈 단지 카드 `contents` (167 × 242, 2열)
const ApartCard = ({ apartment, bookmarkable = false }: ApartCardProps) => {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const navigate = useNavigate();
  const location = useLocation();
  const toggleBookmark = useToggleApartmentBookmark();
  // 서버 응답이 오기 전에 바로 반영하고, 실패하면 되돌린다
  const [bookmarked, setBookmarked] = useState(apartment.isBookmarked ?? false);

  const handleBookmark = () => {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }
    const next = !bookmarked;
    setBookmarked(next);
    toggleBookmark.mutate(
      { apartmentId: apartment.id, bookmarked: next },
      { onError: () => setBookmarked(!next) }
    );
  };

  return (
    <article className={styles["apart-card"]}>
      <Link to={`/apart-info/${apartment.id}`} className={styles["apart-card__link"]}>
        <div className={styles["apart-card__image"]}>
          {apartment.thumbnailFileUrl ? (
            <img src={apartment.thumbnailFileUrl} alt="" loading="lazy" />
          ) : (
            <IoBusiness className={styles["apart-card__placeholder"]} aria-hidden="true" />
          )}
          {apartment.region && (
            <span className={styles["apart-card__region"]}>
              <IoLocationSharp aria-hidden="true" />
              {apartment.region}
            </span>
          )}
        </div>
        <div className={styles["apart-card__info"]}>
          <h3 className={styles["apart-card__name"]}>{apartment.name}</h3>
          <p className={styles["apart-card__location"]}>{apartment.location}</p>
          <p className={styles["apart-card__meta"]}>
            <span>총 {apartment.totalUnit.toLocaleString()}세대</span>
            <span>{apartment.buildingCount}개동</span>
          </p>
        </div>
      </Link>
      {bookmarkable && (
        <button
          type="button"
          className={cx(
            styles["apart-card__bookmark"],
            bookmarked && styles["apart-card__bookmark--active"]
          )}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? "즐겨찾기 해제" : "즐겨찾기"}
          onClick={handleBookmark}
        >
          {bookmarked ? <IoBookmark /> : <IoBookmarkOutline />}
        </button>
      )}
    </article>
  );
};

export default ApartCard;
