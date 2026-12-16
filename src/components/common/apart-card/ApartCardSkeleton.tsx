import styles from "./ApartCardSkeleton.module.scss";

// ApartCard 로딩 자리
const ApartCardSkeleton = () => (
  <div className={styles["apart-card-skeleton"]} aria-hidden="true">
    <div className={styles["apart-card-skeleton__image"]} />
    <div className={styles["apart-card-skeleton__line"]} />
    <div className={styles["apart-card-skeleton__line--short"]} />
  </div>
);

export default ApartCardSkeleton;
