/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * 백엔드 주소. vite.config.ts가 .env·배포 빌드 환경 변수의 API_URL(없으면 기본값)을 주입한다.
   * 소셜 로그인처럼 /api 프록시를 거칠 수 없는 브라우저 이동에만 사용
   */
  readonly API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
