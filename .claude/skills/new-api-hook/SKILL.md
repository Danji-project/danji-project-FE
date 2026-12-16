---
name: new-api-hook
description: 단지톡 FE에서 새 백엔드 API를 연동할 때 사용. API_ENDPOINTS 등록, 응답 타입 정의, TanStack Query 훅(useQuery/useMutation) 작성을 apiService 기반으로 진행한다.
---

# 새 API 훅 만들기

규칙 원문은 `docs/CONVENTIONS.md`의 "API / 데이터".

## 1. 엔드포인트 등록

`src/api/endpoints.ts`의 `API_ENDPOINTS`에 추가한다. 경로는 `/api` 를 뺀 나머지(`apiClient`의 baseURL이 `/api`). 파라미터가 있으면 함수로:

```ts
FEED: {
  DETAIL: (feedId: number) => `/community/feeds/${feedId}`,
},
```

백엔드 도메인(`danjitalk.p-e.kr`)을 코드에 쓰지 않는다.

요청·응답 형식은 Swagger에서 확인한다: `https://danjitalk.p-e.kr/swagger-ui/index.html` (JSON은 `/v3/api-docs`). 추측으로 필드명을 쓰지 않는다.

## 2. 응답 타입 정의

응답을 `interface`로 정의한다. 여러 곳에서 쓰면 `src/api/types.ts`, 한 훅에서만 쓰면 훅 파일 안. `any` 금지.

## 3. 훅 작성 (`src/hooks/useXxx.ts`)

조회 → `useQuery`

```ts
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/endpoints";
import type { FeedDetailResponse } from "../api/types";

export const useFeedDetail = (feedId: number) =>
  useQuery({
    queryKey: ["feed", feedId],
    queryFn: async () => {
      const res = await apiClient.get<FeedDetailResponse>(
        API_ENDPOINTS.FEED.DETAIL(feedId),
      );
      return res.data;
    },
    enabled: !!feedId,
  });
```

생성·수정·삭제 → `useMutation`. 성공 후 관련 목록은 `queryClient.invalidateQueries({ queryKey: [...] })`로 갱신한다.

- queryKey는 `[도메인, ...식별자]` 배열
- 인증은 쿠키 기반이라 헤더에 토큰을 넣지 않는다 (`apiClient`가 `withCredentials` 처리, 401이면 `/login`으로 이동)
- 훅은 요청만 담당한다. 화면 이동·문구 같은 성공/실패 처리는 컴포넌트에서 `mutate(vars, { onSuccess, onError })`로
- 오류 문구·상태 코드는 `src/utils/apiError.ts`의 `getErrorMessage(error)`, `getErrorStatus(error)`로 꺼내고, 입력칸 아래 `errorText` 또는 `Popup`으로 보여준다
- 백엔드 응답 형식은 `{ code, message?, data }` → `apiClient.get<ApiResponse<T>>(...)` 후 `res.data.data`

## 4. 확인

`yarn build`와 `yarn lint`가 통과하는지 확인한다.
