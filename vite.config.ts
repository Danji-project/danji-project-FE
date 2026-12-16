import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

const BACKEND_URL = "https://danjitalk.duckdns.org";

export default defineConfig({
  plugins: [react(), svgr()],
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
});
