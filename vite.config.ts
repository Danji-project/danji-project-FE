import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

// 백엔드 주소. .env(로컬)·Vercel 환경 변수의 API_URL, 없으면 기본값
const DEFAULT_API_URL = "https://danjitalk.p-e.kr";

export default defineConfig(({ mode }) => {
  // 접두사 없이 읽기 위해 세 번째 인자 "" (VITE_ 접두사 규칙을 쓰지 않음)
  const env = loadEnv(mode, process.cwd(), "");
  const BACKEND_URL = env.API_URL || DEFAULT_API_URL;

  return {
    plugins: [react(), svgr()],
    // 클라이언트에는 API_URL 하나만 노출한다 (다른 환경 변수는 번들에 들어가지 않음)
    define: {
      "import.meta.env.API_URL": JSON.stringify(BACKEND_URL),
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      host: true,
      port: 5173,
      proxy: {
        // WebSocket(STOMP) 연결
        "/api/ws": {
          target: BACKEND_URL,
          changeOrigin: true,
          secure: true,
          ws: true,
          cookieDomainRewrite: "localhost",
        },
        // REST API
        "/api": {
          target: BACKEND_URL,
          changeOrigin: true,
          secure: true,
          cookieDomainRewrite: "localhost",
        },
      },
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
      sourcemap: true,
    },
  };
});
