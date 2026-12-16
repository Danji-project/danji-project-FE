---
name: new-store
description: 단지톡 FE에 여러 컴포넌트가 공유하는 클라이언트 상태를 zustand 스토어로 추가할 때 사용. 서버 데이터인지, 기존 스토어로 충분한지 먼저 판단한 뒤 useXxxStore 형태로 만든다.
---

# 새 zustand 스토어 만들기

## 1. 정말 스토어가 필요한지 확인

- 서버에서 받아오는 데이터 → 스토어 말고 TanStack Query (`new-api-hook` 스킬)
- 한 컴포넌트 안에서만 쓰는 값 → `useState`
- 이미 비슷한 스토어가 있는지 `src/stores/` 확인 (모달 문구 `useModalText`, 로딩 플래그 `usePendingStore`, 사용자 `userStore` 등)

## 2. 파일 작성 (`src/stores/useXxxStore.ts`)

```ts
import { create } from "zustand";

interface XxxState {
  value: string;
  setValue: (value: string) => void;
  reset: () => void;
}

export const useXxxStore = create<XxxState>((set) => ({
  value: "",
  setValue: (value) => set({ value }),
  reset: () => set({ value: "" }),
}));
```

- 상태 + 액션을 하나의 `interface`에, setter 이름은 `setXxx`
- 다른 파일에서 쓰는 타입은 `export interface`
- 컴포넌트에서는 필요한 값만 꺼내 쓴다: `const value = useXxxStore((s) => s.value);`

## 3. 확인

`yarn build`와 `yarn lint`가 통과하는지 확인한다.
