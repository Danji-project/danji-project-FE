import styles from "./SocialLogin.module.scss";

const PROVIDERS = [
  { id: "kakao", label: "카카오", icon: "/icons/kakao.png" },
  { id: "naver", label: "네이버", icon: "/icons/naver.png" },
  { id: "google", label: "구글", icon: "/icons/google.png" },
] as const;

// 소셜 로그인은 백엔드 /oauth2/authorization/* 로 브라우저가 직접 이동해야 한다
// (/api 프록시를 거치면 OAuth 세션이 백엔드 도메인과 어긋남). 주소는 VITE_API_URL
const API_URL = import.meta.env.VITE_API_URL;

interface SocialLoginProps {
  title?: string;
}

// Figma `소셜 아이콘`. 로그인 성공 시 백엔드가 /oauth/redirect 로 돌려보낸다
const SocialLogin = ({ title = "SNS 계정으로 로그인" }: SocialLoginProps) => {
  if (!API_URL) {
    if (import.meta.env.DEV) {
      console.warn("VITE_API_URL이 없어 소셜 로그인 버튼을 숨깁니다. .env에 추가하세요.");
    }
    return null;
  }

  const origin = encodeURIComponent(window.location.origin);

  return (
    <section className={styles["social-login"]}>
      <h2 className={styles["social-login__title"]}>{title}</h2>
      <ul className={styles["social-login__list"]}>
        {PROVIDERS.map(({ id, label, icon }) => (
          <li key={id}>
            <a
              href={`${API_URL}/oauth2/authorization/${id}?origin=${origin}`}
              className={styles["social-login__button"]}
              aria-label={`${label}로 로그인`}
            >
              <img src={icon} alt="" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SocialLogin;
