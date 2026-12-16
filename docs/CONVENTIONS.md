# 코딩 컨벤션

단지톡 FE에서 코드를 작성할 때 따르는 규칙. 기존 코드 중 이 규칙과 다른 부분은 수정할 때 함께 맞춘다.

## 네이밍 / 파일

- 폴더명은 kebab-case (`apart-card`, `community-detail`), 컴포넌트 파일과 컴포넌트명은 PascalCase (`ApartCard.tsx`)
- 컴포넌트와 스타일은 같은 이름으로 짝지음: `ApartCard.tsx` + `ApartCard.module.scss`
- 훅은 `useXxx.ts`, zustand 스토어는 `useXxxStore.ts` (신규 파일은 이 형태로 통일)
- 로딩 UI는 `XxxSkeleton.tsx`로 컴포넌트 옆에 둠
- 컴포넌트는 화살표 함수 + `export default`
- 페이지 전용 컴포넌트는 `src/pages/<page>/`에, 두 곳 이상에서 쓰면 `src/components/common/<name>/`으로 옮김

## 스타일

- SCSS Modules 사용. 클래스명은 BEM 스타일(`apart__card__image`)이고 `styles["apart__card"]`처럼 대괄호로 접근
- 공통 값은 `src/styles/index.scss`의 CSS 변수(`--font-family`, `--device-width` 등) 활용
- 새 코드에서 styled-components/emotion은 쓰지 않음 (MUI 내부 의존용으로만 설치됨)
- 정적 이미지는 `public/icons`, `public/svg`, `public/pictures`에 두고 `"/icons/xxx.svg"`처럼 절대 경로 문자열로 참조

## API / 데이터

- 서버 요청은 반드시 `/api` 경로로 보냄 (개발: Vite proxy, 배포: Cloudflare Worker `worker/index.ts`). 백엔드 도메인을 코드에 직접 쓰지 않음
- 인증은 쿠키 기반(`withCredentials: true`). 토큰을 localStorage에 저장하지 않음. 로그인 여부 플래그만 `localStorage.isLoggedIn`, 사용자 정보는 `localStorage.userData` + `useUserInfoStore`
- 서버 통신은 `src/hooks/`의 커스텀 훅으로 감싸서 컴포넌트에서 사용
  - 조회는 `useQuery`, 생성·수정·삭제는 `useMutation`
  - 신규 코드는 `src/api/client.ts`의 `apiClient`/`apiService`와 `src/api/endpoints.ts`의 `API_ENDPOINTS`를 사용 (기존 코드엔 `axios` 직접 호출 + 하드코딩 URL이 섞여 있음)
- 응답 타입은 `interface`로 정의하고 `any`를 쓰지 않음. 공통 타입은 `src/api/types.ts`
- 타입만 가져올 때는 `import type` / `import { type X }` 사용 (`verbatimModuleSyntax` 켜져 있음)

## 상태 관리

- 서버 상태는 TanStack Query, 여러 컴포넌트가 공유하는 클라이언트 상태(모달 텍스트, 로딩 플래그, 검색어, 채팅방 등)는 zustand
- 한 컴포넌트 안에서만 쓰는 상태는 `useState`
- zustand 스토어는 `interface XxxState` + `create<XxxState>((set) => ({ ... }))` 형태, setter는 `setXxx`

## 라우팅

- 라우트는 `src/routes/AppRoutes.tsx`에만 추가
- 로그인이 필요한 화면은 `<ProtectedRoute element={<Page />} />`로 감쌈
- 비로그인 전용 화면(로그인·회원가입·계정 찾기)은 `AuthRoutes` 하위에 둠

## 채팅(WebSocket)

- `WebSocketProvider`(`src/hooks/WebSocketContext.tsx`)가 `/api/ws/token`으로 토큰을 받은 뒤 STOMP 연결을 유지함
- 채팅 컴포넌트는 이 Context로 구독/발행하고 연결을 새로 만들지 않음

## Git

- 브랜치: `<이슈번호>-<type>-<작성자>-<작업명>` (예: `60-feat-hana-mypageAddApart`), `develop`에서 작업 후 PR로 `main` 병합
- 커밋 메시지: `<type>: <한글 설명>` (type: feat, fix, refactor, style, chore, docs)
- `.env`는 커밋하지 않음. 변수 목록은 `.env.example`에 (비밀값 없이) 적는다
- 환경 변수에 `VITE_` 접두사를 쓰지 않는다. 클라이언트에 필요한 값만 `vite.config.ts`의 `define`으로 하나씩 주입 (`import.meta.env.API_URL`)

## 주석 / 언어

- 주석과 UI 문구는 한국어
- 디버깅용 `console.log`는 커밋 전에 제거
