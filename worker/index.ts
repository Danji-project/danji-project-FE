// Cloudflare Worker: /api/* 를 백엔드로 넘기고, 나머지는 정적 자산(dist)을 돌려준다.
// 같은 주소(origin)로 요청하므로 로그인 쿠키(access·refresh)가 이 도메인에 저장된다.
// (개발 서버에서는 vite.config.ts의 proxy가 같은 일을 한다)

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  API_URL: string;
}

const DEFAULT_API_URL = "https://danjitalk.p-e.kr";

const proxyToBackend = (request: Request, apiUrl: string) => {
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, apiUrl);
  // 리다이렉트는 따라가지 않고 그대로 브라우저에 돌려준다
  return fetch(new Request(target, request), { redirect: "manual" });
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return proxyToBackend(request, env.API_URL || DEFAULT_API_URL);
    }
    return env.ASSETS.fetch(request);
  },
};
