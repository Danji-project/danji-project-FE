---
name: new-component
description: 단지톡 FE에 새 React 컴포넌트(또는 페이지)를 만들 때 사용. TSX + SCSS Module 짝, 폴더 위치, BEM 클래스명, 필요 시 Skeleton과 라우트 등록까지 프로젝트 컨벤션대로 생성한다.
---

# 새 컴포넌트 / 페이지 만들기

규칙 원문은 `docs/CONVENTIONS.md`. 아래 순서로 진행한다.

## 1. 위치 정하기

| 종류 | 위치 |
| --- | --- |
| 라우트 화면 | `src/pages/<page-name>/<PageName>.tsx` |
| 특정 페이지에서만 쓰는 하위 컴포넌트 | 그 페이지 폴더 안 |
| 도메인 컴포넌트 (채팅, 커뮤니티 등) | `src/components/<domain>/` |
| 두 곳 이상에서 재사용 | `src/components/common/<kebab-name>/` |

만들기 전에 `src/components/common/`에 비슷한 컴포넌트(InputField, TextModal, TabList, CommonPagination 등)가 있는지 먼저 확인하고, 있으면 재사용한다.

## 2. 파일 만들기

`<Name>.tsx`

```tsx
import styles from "./<Name>.module.scss";

interface <Name>Props {
  // props
}

const <Name> = ({}: <Name>Props) => {
  return <div className={styles["<kebab-name>"]}></div>;
};

export default <Name>;
```

`<Name>.module.scss`

```scss
.<kebab-name> {
  &__title {
  }
}
```

- 클래스명은 BEM(`block__element`), 접근은 `styles["block__element"]`
- 타입만 import 할 때는 `import type`
- 서버 데이터는 컴포넌트에서 axios를 직접 부르지 말고 `src/hooks/`의 훅을 사용 (없으면 `new-api-hook` 스킬)

## 3. 로딩 상태가 있으면

같은 폴더에 `<Name>Skeleton.tsx` + `<Name>Skeleton.module.scss`를 만든다.

## 4. 페이지라면 라우트 등록

`src/routes/AppRoutes.tsx`에 `<Route>` 추가. 로그인이 필요하면 `<ProtectedRoute element={<Page />} />`로 감싼다.

## 5. 확인

`yarn build`와 `yarn lint`가 통과하는지 확인한다.
