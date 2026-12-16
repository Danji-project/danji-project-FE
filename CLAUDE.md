# CLAUDE.md - 단지네 프로젝트 (FE)

## 1. 프로젝트 개요

단지톡(Danjitalk) 프론트엔드. 아파트 단지 단위로 주민이 소통하는 웹 서비스의 화면.

- 주요 기능: 회원가입/로그인/계정 찾기, 아파트 검색 및 상세 정보, 내 단지 등록, 단지 커뮤니티(피드·댓글·좋아요·북마크), 1:1/단체 채팅, 마이페이지/설정
- 화면 형태: 데스크톱에서는 모바일 기기 프레임(`PreviewDevice`, 390×698) 안에 앱을 띄우고 옆에 서비스 소개(`ServiceIntro`)를 보여줌. 920px 미만이면 모바일 레이아웃.
- 백엔드: `https://danjitalk.p-e.kr` (REST `/api/*`, WebSocket STOMP `/api/ws/chat`). 채팅 WebSocket은 `/api` 프록시를 거치지 않고 `API_URL`로 직접 연결한다(`src/api/chatSocket.ts`). `/topic/chat/{id}` 구독 취소는 서버에서 **채팅방 나가기**로 처리되므로 화면을 떠날 때 구독을 풀지 않는다. API 명세는 Swagger `https://danjitalk.p-e.kr/swagger-ui/index.html` (JSON: `/v3/api-docs`)에서 확인한다. 예전 주소 `danjitalk.duckdns.org`는 더 이상 쓰지 않음
- 배포: Cloudflare Workers (`wrangler.jsonc`). `dist`를 정적 자산으로 올리고 없는 경로는 `index.html`(SPA fallback). `/api/*`는 `worker/index.ts`가 백엔드(`API_URL` 변수)로 프록시한다. 응답 헤더는 `public/_headers`. `wrangler deploy`·`wrangler dev`는 `wrangler.jsonc`의 `build.command`로 먼저 빌드(`npm run build`, 패키지 매니저와 무관)를 실행한다. 로컬에서 배포 환경 확인은 `yarn preview:worker`(http://localhost:8787), 배포는 `yarn deploy` 또는 Cloudflare Git 연동
- 환경 변수: `.env.example` 참고 (`cp .env.example .env`). `VITE_` 접두사를 쓰지 않는다.
  - `API_URL`(백엔드 주소, 기본 `https://danjitalk.p-e.kr`): 개발 서버 `/api` 프록시 대상 + 소셜 로그인(`/oauth2/authorization/*`) 이동 주소
  - 클라이언트에 노출할 값은 `vite.config.ts`의 `define`에 하나씩 명시하고 `src/types/env.d.ts`에 타입을 추가한다 (그 외 환경 변수는 번들에 들어가지 않음)
  - 로컬은 `.env`, 배포는 Cloudflare 빌드 환경 변수에 같은 이름으로 설정 (Worker 런타임의 프록시 대상은 `wrangler.jsonc`의 `vars.API_URL`)

## 2. 기술 스택

- Language: TypeScript (strict, `noUnusedLocals`/`noUnusedParameters` 켜짐)
- Framework: React 19
- Routing: react-router v7 (`react-router`에서 import. `react-router-dom`은 설치하지 않음)
- Build: Vite 7 (`vite-plugin-svgr`로 SVG를 컴포넌트로 import 가능)
- Test: Vitest (아직 미설치·테스트 파일 없음. 도입 시 devDependency 추가 필요)
- Package Manager: yarn 1 (`packageManager` 필드로 고정. yarn이 전역 설치되어 있지 않으면 `corepack yarn ...`). lock 파일은 `yarn.lock` 하나만 유지
- 경로 별칭: `@/` → `src/` (TS·Vite·SCSS `@use "@/styles/typography" as t;` 모두 사용 가능)
- Cache & Data Fetching: TanStack Query v5 + axios
- State Management: zustand v5
- Styling: SCSS Modules (`*.module.scss`), 전역 스타일은 `src/styles/index.scss`. 폰트는 Pretendard
- 기타: MUI(스켈레톤·date picker 등 일부), `@stomp/stompjs`(채팅), dayjs, react-icons, react-spinners

## 3. 명령어

```bash
yarn            # 의존성 설치
yarn dev        # 개발 서버 (http://localhost:5173, /api 는 백엔드로 프록시)
yarn build      # tsc -b && vite build  → 타입 에러가 있으면 빌드 실패
yarn lint       # eslint
yarn preview    # 빌드 결과 미리보기
yarn preview:worker  # 빌드 후 Cloudflare Worker로 실행 (/api 프록시 포함, :8787)
yarn deploy     # 빌드 후 Cloudflare Workers 배포 (wrangler 로그인 필요)
```

작업 후에는 최소한 `yarn build`(타입 체크 포함)와 `yarn lint`를 통과시킬 것.

## 4. 폴더 구조

```
src/
├── main.tsx              # 엔트리. QueryClientProvider, axios 기본 설정(api/client) 로드
├── App.tsx               # Router + 전역 에러 화면
├── api/
│   ├── chatSocket.ts     # 채팅 STOMP 연결(앱 전체 하나): 토큰 발급·재연결·방 구독
│   ├── client.ts         # axios 인스턴스(baseURL "/api", withCredentials, 401 시 /login 이동)와 apiService
│   ├── endpoints.ts      # API_ENDPOINTS 상수
│   └── types.ts          # 공통 응답 타입, HttpStatus
├── routes/
│   ├── AppRoutes.tsx     # 전체 라우트 정의
│   ├── AuthRoutes.tsx    # 로그인/회원가입/계정찾기 등 비로그인 라우트
│   └── ProtectedRoute.tsx# localStorage "isLoggedIn" 확인 후 /login 리다이렉트
├── pages/<page-name>/    # 라우트 단위 화면. 해당 페이지 전용 하위 컴포넌트도 같은 폴더에 둠
├── components/
│   ├── common/<name>/    # 여러 페이지에서 재사용하는 공통 컴포넌트·스켈레톤
│   └── <domain>/         # 도메인별 컴포넌트 (chat-component, community, apart-detail, landing 등)
├── layouts/              # Header 등 레이아웃
├── hooks/                # TanStack Query 기반 API 훅(useXxx.ts), useChatRoomSocket
├── stores/               # zustand 스토어 (useXxxStore.ts)
├── utils/                # 순수 함수 (날짜, 검증, 포맷 등)
├── types/                # 전역 타입 선언 (*.d.ts)
├── styles/index.scss     # 전역 스타일, CSS 변수
└── assets/               # import해서 쓰는 SVG 등
public/
├── icons/, svg/, pictures/   # 경로 문자열("/icons/xxx.svg")로 참조하는 정적 리소스
└── woff/, pretendard.css     # 폰트
```

## 5. 컨벤션

코드 규칙은 [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md)에 정리되어 있다. 코드를 작성·수정하기 전에 읽고 따를 것.

핵심만 요약:

- 폴더 kebab-case, 컴포넌트 PascalCase, `Xxx.tsx` + `Xxx.module.scss` 짝, BEM 클래스명
- 서버 통신은 `src/hooks/`의 TanStack Query 훅 + `apiClient`/`API_ENDPOINTS`, 경로는 항상 `/api`
- 공유 클라이언트 상태만 zustand(`useXxxStore`), 나머지는 `useState`
- `any` 금지, 타입 import는 `import type`

## 6. Skills

`.claude/skills/`에 있는 프로젝트 전용 스킬. 해당 작업을 할 때 먼저 불러 쓴다.

| 스킬 | 언제 쓰나 | 하는 일 |
| --- | --- | --- |
| `new-component` | 컴포넌트·페이지 추가 | 위치 결정, TSX + SCSS Module 생성, Skeleton, 라우트 등록 |
| `new-api-hook` | 백엔드 API 연동 | `API_ENDPOINTS` 등록, 응답 타입, `useQuery`/`useMutation` 훅 작성 |
| `new-store` | 공유 클라이언트 상태 추가 | 스토어가 필요한지 판단 후 `useXxxStore` 작성 |

## 7. Hooks

`.claude/settings.json`에 등록된 Claude Code 훅. 스크립트는 `.claude/hooks/`(Node.js).

| 시점 | 대상 | 스크립트 | 동작 |
| --- | --- | --- | --- |
| UserPromptSubmit | 모든 요청 | `branch-context.mjs` | 현재 브랜치·변경 파일 수를 컨텍스트에 넣음. 요청이 현재 브랜치와 다른 기능이면 새 브랜치부터 만들게 함 |
| PreToolUse | Edit, Write | `protect-files.mjs` | `.env`, `.env.*`(템플릿 `.env.example` 제외), `yarn.lock`, `package-lock.json` 수정을 차단 |
| PreToolUse | Edit, Write, Bash, PowerShell | `require-feature-branch.mjs` | `main`·`master`·`develop`(detached HEAD 포함)에서 프로젝트 파일 수정과 `git commit`/`merge`/`push`를 차단. 보호 브랜치로 직접 push 차단. 새 브랜치 이름이 `<이슈번호>-<type>-<작성자>-<작업명>`이 아니면 차단. `.claude/`, `CLAUDE.md`, `.mcp.json`은 예외 |
| PostToolUse | Edit, Write | `lint-changed-file.mjs` | 수정한 `.ts`/`.tsx` 파일에 ESLint 실행, 오류가 있으면 Claude에게 돌려줘 바로 수정 |

- 훅이 막거나 오류를 돌려주면 우회하지 말고 메시지대로 처리한다.
- 기능 하나 = 브랜치 하나. `develop`에서 브랜치를 만들고, 이슈 번호·작성자를 모르면 추측하지 말고 사용자에게 묻는다. 공통 헬퍼는 `.claude/hooks/git-branch.mjs`(보호 브랜치 목록, 이름 규칙).
- `node_modules`가 없으면(설치 전) ESLint 훅은 건너뛴다.
- 훅을 추가·수정하면 이 표도 함께 갱신한다.

## 8. MCP

`.mcp.json`(프로젝트 범위)에 등록된 MCP 서버.

| 서버 | 주소 | 용도 |
| --- | --- | --- |
| `figma` | `https://mcp.figma.com/mcp` (Figma 공식 원격 서버) | Figma 프레임 링크로 디자인 정보(레이아웃, 색상, 텍스트, 변수)를 읽어 화면 구현 |

- 처음 한 번 `claude` 실행 시 서버 사용 승인, 이후 `/mcp`에서 `figma` 선택 → 브라우저로 Figma 로그인(OAuth)
- Figma 디자인을 구현할 때도 결과 코드는 `docs/CONVENTIONS.md`(SCSS Modules, BEM 등)를 따른다. MCP가 내놓는 Tailwind/인라인 스타일 코드를 그대로 붙여 넣지 않는다.
