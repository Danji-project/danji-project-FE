import styles from "./ServiceIntro.module.scss";

const SERVICES = [
  { label: "채팅", icon: "/icons/chatting.svg" },
  { label: "공지사항", icon: "/icons/alram.svg" },
  { label: "시설정보", icon: "/icons/info.svg" },
  { label: "문의하기", icon: "/icons/question.svg" },
];

// 데스크톱에서 기기 프레임 옆에 보여주는 서비스 소개
const ServiceIntro = () => {
  return (
    <section className={styles["service-intro"]} aria-label="서비스 소개">
      <img
        className={styles["service-intro__logo"]}
        src="/logo-danji.png"
        alt=""
      />
      <h1 className={styles["service-intro__name"]}>단지톡</h1>
      <p className={styles["service-intro__slogan"]}>아파트 생활의 시작</p>

      <div className={styles["service-intro__body"]}>
        <h2 className={styles["service-intro__title"]}>단지 생활을 더 쉽게!</h2>
        <p className={styles["service-intro__desc"]}>
          관리자와 입주민을 위한 스마트한 소통 플랫폼
        </p>
      </div>

      <ul className={styles["service-intro__list"]}>
        {SERVICES.map(({ label, icon }) => (
          <li key={label} className={styles["service-intro__item"]}>
            <img src={icon} alt="" className={styles["service-intro__icon"]} />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ServiceIntro;
