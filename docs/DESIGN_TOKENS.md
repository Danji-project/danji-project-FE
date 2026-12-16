# 디자인 토큰

출처: Figma `DanjiTalk` / Design 페이지 (`node-id=71-2`)
추출일: 2026-12-16

- **색상·타이포·효과**는 Figma 변수(Variables/Styles)에서 그대로 가져왔다. 화면 13개(로그인 에러, 회원가입, 메인, 검색 결과, 단지상세, 커뮤니티 상세, 시설예약, 방문차량, 채팅, 마이페이지, 설정, 공지사항, 관리자 홈)에서 쓰인 변수를 합친 것이다.
- **간격·크기**는 Figma에 변수로 등록되어 있지 않아 레이어 좌표(메타데이터)에서 반복되는 값을 뽑았다.
- **모서리 반경(radius)**은 이번 추출에서 확인하지 못했다(MCP 호출 한도). [미확인 항목](#7-미확인-항목)에 남겨 둔다.

---

## 1. 색상

### 1.1 Primary (브랜드 블루)

| 토큰 | Figma 변수 | 값 | 쓰임(관찰) |
| --- | --- | --- | --- |
| `--color-primary-100` | `primary/100` | `#EAF1FF` | 연한 배경, 선택된 칩 배경 |
| `--color-primary-200` | `primary/200` | `#D5E4FF` | |
| `--color-primary-300` | `primary/300` | `#C1D6FF` | |
| `--color-primary-400` | `primary/400` | `#ACC9FF` | |
| `--color-primary-500` | `primary/500` | `#97BBFF` | **기본 브랜드 색**. 버튼, 활성 탭, 포커스 |
| `--color-primary-600` | `primary/600` | `#7996CC` | |
| `--color-primary-700` | `primary/700` | `#5B7099` | |
| `--color-primary-900` | `primary/900` | `#1E2533` | 진한 텍스트·버튼 |

`primary/800`은 어떤 화면에서도 쓰이지 않아 값을 모른다.

### 1.2 Sub 01 (핑크) / Sub 02 (그린)

| 토큰 | Figma 변수 | 값 |
| --- | --- | --- |
| `--color-sub01-100` | `sub01/100` | `#FFEAEF` |
| `--color-sub01-500` | `sub01/500` | `#FF97B1` |
| `--color-sub01-700` | `sub01/700` | `#995B6A` |
| `--color-sub02-100` | `sub02/100` | `#DBF5DB` |
| `--color-sub02-500` | `sub02/500` | `#4BCE4D` |
| `--color-sub02-600` | `sub02/600` | `#3CA53E` |
| `--color-sub02-700` | `sub02/700` | `#2D7C2E` |

카테고리 태그·뱃지 색 구분, 성공 메시지(사용 가능한 이메일 = `sub02/600`)에 쓰인다.

### 1.3 텍스트

| 토큰 | Figma 변수 | 값 | 쓰임 |
| --- | --- | --- | --- |
| `--color-text-main` | `font/main` | `#111111` | 본문, 제목 |
| `--color-text-sub01` | `font/sub01` | `#505050` | 보조 본문 |
| `--color-text-sub02` | `font/sub02` | `#767676` | 캡션, 메타 정보 |
| `--color-text-disabled01` | `font/disabled01` | `#999999` | 비활성 텍스트 |
| `--color-text-disabled02` | `font/disabled02` | `#C0C0C0` | placeholder |
| `--color-text-white` | `font/white` | `#FFFFFF` | 진한 배경 위 텍스트 |

### 1.4 배경·선·상태

| 토큰 | Figma 변수 | 값 | 쓰임 |
| --- | --- | --- | --- |
| `--color-bg-white` | `White` | `#FFFFFF` | 기본 배경 |
| `--color-bg-back` | `Etc/back` | `#F9FBFF` | 카드·섹션 배경 |
| `--color-bg-black` | `BG/Black_Color` | `#111111` | 상태바 아이콘 등 |
| `--color-stroke` | `Etc/stroke` | `#EDEDED` | 구분선, 인풋 테두리 |
| `--color-warning` | `Etc/warning` | `#D91C1C` | 에러 메시지·에러 테두리 |
| `--color-blue` | `Blue` | `#3B68FF` | 그림자·글래스 효과 기준색, 강조 |
| `--color-dark-blue` | `Dark Blue` | `#2B3F6C` | |

> Figma에 `warning`(`#b71c1c`)과 `Etc/warning`(`#D91C1C`) 두 개가 공존한다. 로그인 에러 화면에 둘 다 나온다. 디자이너 확인 전까지 `Etc/warning`을 기준으로 쓰고 `#b71c1c`는 토큰에 넣지 않는다.
> `Blue` 변수 이름 뒤에 공백이 잔뜩 붙어 있다(`"Blue          "`). Figma에서 정리 요청.

---

## 2. 타이포그래피

- 폰트: **Pretendard** (상태바만 iOS 기본 `SF Pro Text` → 코드에서는 구현하지 않음)
- 자간: 모든 Pretendard 스타일이 `letterSpacing: -2.5`. 크기와 무관하게 같은 값이므로 **퍼센트(-2.5%)**로 해석해 `-0.025em`으로 쓴다. (`-2.5px`이면 15px 글자에서 글자가 겹친다)
- 굵기: Regular 400 / SemiBold 600 두 가지만 쓰인다.

| 토큰(믹스인) | Figma 스타일 | size / line-height | weight |
| --- | --- | --- | --- |
| `headline-03` | `Headline/SemiBold/HL03Sb` | 24 / 34 | 600 |
| `headline-04` | `Headline/SemiBold/HL04Sb` | 20 / 28 | 600 |
| `headline-06` | `Headline/SemiBold/HL06Sb` | 16 / 24 | 600 |
| `title-01-sb` | `Title/Semibold/Tt01Sb` | 24 / 34 | 600 |
| `title-03-sb` | `Title/Semibold/Tt03Sb` | 18 / 28 | 600 |
| `title-04-sb` | `Title/Semibold/Tt04Sb` | 16 / 24 | 600 |
| `title-04-rg` | `Title/Regular/Tt04Rg` | 16 / 24 | 400 |
| `body-01-sb` | `Body/Semibold/Bd01Sb` | 15 / 22 | 600 |
| `body-01-rg` | `Body/Regular/Bd01Rg` | 15 / 22 | 400 |
| `body-02-sb` | `Body/Semibold/Bd02Sb` | 14 / 20 | 600 |
| `body-02-rg` | `Body/Regular/Bd02Rg` | 14 / 20 | 400 |
| `body-03-rg` | `Body/Regular/Bd03Rg` | 13 / 18 | 400 |
| `body-04-sb` | `Body/Semibold/Bd04Sb` | 12 / 18 | 600 |
| `body-04-rg` | `Body/Regular/Bd04Rg` | 12 / 18 | 400 |
| `caption-01-sb` | `Caption/Semibold/Cp01Sb` | 13 / 18 | 600 |
| `caption-01-rg` | `Caption/Regular/Cp01Rg` | 13 / 18 | 400 |
| `button-01-sb` | `Button/Regular/Semibold/Bt01Sb` | 16 / 24 | 600 |
| `button-01-rg` | `Button/Regular/Bt01Rg` | 16 / 24 | 400 |
| `button-02-sb` | `Button/Regular/Semibold/Bt02Sb` | 14 / 20 | 600 |
| `button-02-rg` | `Button/Regular/Bt02Rg` | 14 / 20 | 400 |

중복: `HL03Sb` = `Tt01Sb`, `HL06Sb` = `Tt04Sb`, `Bd03Rg` = `Cp01Rg`. 값이 같아도 이름은 Figma대로 따로 두어 디자인 파일과 1:1로 찾을 수 있게 한다.

---

## 3. 효과(그림자·글래스)

| 토큰 | Figma 효과 | CSS |
| --- | --- | --- |
| `--shadow-blue` | `Drop shadow blue` | `box-shadow: 0 0 2px rgba(59, 104, 255, 0.35)` |
| `glass` 믹스인 | `Glass` | `box-shadow: inset 0 0 3px rgba(59, 104, 255, 0.38), 0 0 4px rgba(59, 104, 255, 0.1); backdrop-filter: blur(2px)` |

`Glass stroke` 변수는 값이 비어 있다. 글래스 아이콘(`Iconex/Glass/Location`, `Iconex/Glass/Calendar`)과 카테고리 카드에 쓰인다.

---

## 4. 레이아웃·간격 (레이어 좌표에서 도출)

### 4.1 화면 골격

| 토큰 | 값 | 근거 |
| --- | --- | --- |
| `--device-width` | `390px` | 모든 화면 폭 |
| `--device-height` | `844px` | 기본 화면 높이 (iPhone 14 기준) |
| `--statusbar-height` | `44px` | `스테이터스바` 인스턴스 |
| `--header-height` | `56px` | `Header` 인스턴스 (상태바 포함 Head = 100px) |
| `--tab-height` | `48px` | `Tab2` (단지상세 상단 탭 4개, 각 97.5px) |
| `--home-indicator-height` | `34px` | `Footer` 인스턴스 = iOS 홈 인디케이터 영역. 하단 탭바가 아님 |
| `--page-padding-x` | `20px` | Body 안 콘텐츠 폭 350px (390 − 20×2) |
| `--page-padding-top` | `20px` | Body 첫 요소 y=20 |
| `--sheet-padding-x` | `40px` | 바텀시트 Body 폭 310px |
| `--popup-width` | `330px` | `팝업` 인스턴스 |
| `--side-nav-width` | `245px` | `side navigation` (메뉴 클릭) |

> 현재 코드의 `PreviewDevice`는 `390×698`이다. 디자인은 `390×844`이므로 데스크톱 프레임 높이를 어떻게 할지 정해야 한다([구현 계획 §1](IMPLEMENTATION_PLAN.md#1-결정이-필요한-것)).

### 4.2 간격 스케일

반복해서 나오는 값: `4 · 8 · 12 · 16 · 20 · 24 · 32 · 40`

| 토큰 | 값 | 대표 사례 |
| --- | --- | --- |
| `--space-4` | 4px | 라벨–텍스트 사이, 텍스트 행 간 |
| `--space-8` | 8px | 섹션 타이틀 → 카드 (title y=0, card y=32 중 24+8) |
| `--space-12` | 12px | 정보 카드 내부 패딩 |
| `--space-16` | 16px | 2열 카드 사이 거터 (167 + 16 + 167) |
| `--space-20` | 20px | 페이지 좌우·상단 패딩, 인풋 사이 (76 + 20 = 96) |
| `--space-24` | 24px | |
| `--space-32` | 32px | 그룹 사이 (로그인 Top ↔ Bottom) |
| `--space-40` | 40px | 바텀시트 좌우 패딩 |

섹션과 섹션 사이는 일관되게 **20px**(단지상세 content y값 차이 − 높이).

### 4.3 컴포넌트 치수

| 컴포넌트 | Figma 이름 | 크기 |
| --- | --- | --- |
| 기본 버튼 (L) | `로그인 버튼` | 350 × **52** |
| 버튼 (M) | `로그인 버튼`, `button` | 350 × **40**, 3분할 108.67 × 40, 2분할 149/169 × 40 |
| 인풋 필드 | `아이디 입력`, `비밀번호 입력` | 필드 350 × 52, 라벨 포함 350 × 76 (라벨 24) |
| 검색창 | `검색창` | 350 × 42 |
| 카테고리 태그 | `카테고리/Category Tag` | 높이 36, 폭은 텍스트에 맞춤 |
| 뱃지 | `뱃지` | 높이 28 |
| 토글 | `Component 29` | 36 × 20 |
| FAB | `FAB` | 52 × 52 |
| 아이콘 | `Icon`, `turn off` | 12 / 16 / 24 |
| 사용자 프로필 행 | `사용자 프로필` | 310 × 48 |
| 댓글 입력창 | `댓글창` | 350 × 52 |
| 단지 사진 썸네일 | `Rectangle` | 70 × 70, 간격 12 |
| 홈 단지 카드 | `contents` | 167 × 242 (2열) |

---

## 5. 코드 적용안

`src/styles/_tokens.scss`를 만들고 `index.scss`에서 `@use`한다. 색·간격·크기는 CSS 변수, 타이포·효과는 믹스인.

```scss
// src/styles/_tokens.scss
:root {
  // primary
  --color-primary-100: #eaf1ff;
  --color-primary-200: #d5e4ff;
  --color-primary-300: #c1d6ff;
  --color-primary-400: #acc9ff;
  --color-primary-500: #97bbff;
  --color-primary-600: #7996cc;
  --color-primary-700: #5b7099;
  --color-primary-900: #1e2533;
  // sub
  --color-sub01-100: #ffeaef;
  --color-sub01-500: #ff97b1;
  --color-sub01-700: #995b6a;
  --color-sub02-100: #dbf5db;
  --color-sub02-500: #4bce4d;
  --color-sub02-600: #3ca53e;
  --color-sub02-700: #2d7c2e;
  // text
  --color-text-main: #111111;
  --color-text-sub01: #505050;
  --color-text-sub02: #767676;
  --color-text-disabled01: #999999;
  --color-text-disabled02: #c0c0c0;
  --color-text-white: #ffffff;
  // bg / line / state
  --color-bg-white: #ffffff;
  --color-bg-back: #f9fbff;
  --color-bg-black: #111111;
  --color-stroke: #ededed;
  --color-warning: #d91c1c;
  --color-blue: #3b68ff;
  --color-dark-blue: #2b3f6c;
  // effect
  --shadow-blue: 0 0 2px rgba(59, 104, 255, 0.35);
  // layout
  --device-width: 390px;
  --device-height: 844px;
  --statusbar-height: 44px;
  --header-height: 56px;
  --tab-height: 48px;
  --home-indicator-height: 34px;
  --page-padding-x: 20px;
  --sheet-padding-x: 40px;
  --popup-width: 330px;
  --side-nav-width: 245px;
  // spacing
  --space-4: 4px;
  --space-8: 8px;
  --space-12: 12px;
  --space-16: 16px;
  --space-20: 20px;
  --space-24: 24px;
  --space-32: 32px;
  --space-40: 40px;
  // component
  --button-height-l: 52px;
  --button-height-m: 40px;
  --input-height: 52px;
  --search-height: 42px;
  --tag-height: 36px;
}
```

```scss
// src/styles/_typography.scss
@mixin text($size, $line, $weight) {
  font-family: var(--font-family);
  font-size: $size;
  line-height: $line;
  font-weight: $weight;
  letter-spacing: -0.025em;
}

$type-scale: (
  "headline-03": (24px, 34px, 600),
  "headline-04": (20px, 28px, 600),
  "headline-06": (16px, 24px, 600),
  "title-01-sb": (24px, 34px, 600),
  "title-03-sb": (18px, 28px, 600),
  "title-04-sb": (16px, 24px, 600),
  "title-04-rg": (16px, 24px, 400),
  "body-01-sb": (15px, 22px, 600),
  "body-01-rg": (15px, 22px, 400),
  "body-02-sb": (14px, 20px, 600),
  "body-02-rg": (14px, 20px, 400),
  "body-03-rg": (13px, 18px, 400),
  "body-04-sb": (12px, 18px, 600),
  "body-04-rg": (12px, 18px, 400),
  "caption-01-sb": (13px, 18px, 600),
  "caption-01-rg": (13px, 18px, 400),
  "button-01-sb": (16px, 24px, 600),
  "button-01-rg": (16px, 24px, 400),
  "button-02-sb": (14px, 20px, 600),
  "button-02-rg": (14px, 20px, 400),
);

@mixin typo($name) {
  $v: map-get($type-scale, $name);
  @include text(nth($v, 1), nth($v, 2), nth($v, 3));
}

@mixin glass {
  box-shadow:
    inset 0 0 3px rgba(59, 104, 255, 0.38),
    0 0 4px rgba(59, 104, 255, 0.1);
  backdrop-filter: blur(2px);
}
```

사용 예 (SCSS Module):

```scss
@use "@/styles/typography" as t; // 별칭이 없으면 상대 경로로

.login__button {
  height: var(--button-height-l);
  background-color: var(--color-primary-500);
  color: var(--color-text-white);
  @include t.typo("button-01-sb");
}
```

규칙:

- 새 코드에서 색상 HEX를 직접 쓰지 않는다. 토큰에 없는 색이 디자인에 나오면 먼저 이 문서와 `_tokens.scss`에 추가한다.
- `font-size`를 직접 쓰지 않고 `typo()` 믹스인을 쓴다.
- 기존 `--color-text: black`은 `--color-text-main`으로 대체한다.

---

## 6. Figma 변수 이름 ↔ 코드 토큰 규칙

| Figma | 코드 |
| --- | --- |
| `primary/500` | `--color-primary-500` |
| `font/sub02` | `--color-text-sub02` |
| `Etc/stroke` | `--color-stroke` |
| `Body/Regular/Bd02Rg` | `typo("body-02-rg")` |
| `Button/Regular/Semibold/Bt01Sb` | `typo("button-01-sb")` |

---

## 7. 미확인 항목

Figma MCP 호출 한도(Starter 플랜)에 걸려 아래는 확인하지 못했다. 한도가 풀리면 대표 컴포넌트에 `get_design_context`를 돌려 채운다.

> 현재 `_tokens.scss`에 **가정값**으로 들어가 있는 것 (Figma 확인 후 교체):
> `--radius-4/8/12/16/20/full`(버튼·인풋 8, 팝업 16, 바텀시트 상단 20, 태그·뱃지 full), `--color-dim: rgba(0,0,0,0.5)`,
> 버튼 상태(primary-500 → hover primary-600, 비활성 stroke 배경 + disabled01 글자), 인풋 상태(기본 stroke, 포커스 primary-500, 에러 warning, 비활성 bg-back).
> 메인·검색(4단계): `--color-image-overlay: rgba(17,17,17,0.45)`(사진 위 위치 칩·즐겨찾기 버튼), `--color-glass-bg: rgba(255,255,255,0.6)`(카테고리 카드), `--apart-card-image-height: 140px`, `--category-card-height: 88px`. 단지 카드 167×242는 Figma 값.
> 단지상세·커뮤니티(4단계): `--apart-photo-height: 200px`, `--feed-thumb-size: 72px`, 아바타 32/40/64. 정보 카드 라벨 80 + 값 238은 Figma 값.

- [ ] **모서리 반경**: 버튼, 인풋, 카드(정보 카드·단지 카드), 팝업, 바텀시트 상단, 태그, 썸네일
- [ ] 인풋 상태별 테두리/배경 (기본·포커스·에러·비활성)
- [ ] 버튼 상태별 색 (기본·비활성·보조 버튼) — `primary/500` 기본, `primary/900` 진한 버튼으로 추정
- [ ] 바텀시트·팝업 dim 배경 투명도
- [ ] `primary/800` 값, Headline 01·02·05 / Title 02 존재 여부
- [ ] 아이콘 에셋 목록 (`Iconex/Glass/*`, `turn off` 등) 다운로드
