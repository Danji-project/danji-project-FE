import { useState } from "react";
import type { ApartmentSummary } from "@/api/types";
import ApartCard from "@/components/common/apart-card/ApartCard";
import ApartCardGrid from "@/components/common/apart-card/ApartCardGrid";
import ApartCardSkeleton from "@/components/common/apart-card/ApartCardSkeleton";
import Badge from "@/components/common/badge/Badge";
import BottomSheet from "@/components/common/bottom-sheet/BottomSheet";
import Button from "@/components/common/button/Button";
import Checkbox from "@/components/common/checkbox/Checkbox";
import Dropdown from "@/components/common/dropdown/Dropdown";
import Fab from "@/components/common/fab/Fab";
import InputField from "@/components/common/input-field/InputField";
import Popup from "@/components/common/popup/Popup";
import SearchBox from "@/components/common/search-box/SearchBox";
import Tabs from "@/components/common/tabs/Tabs";
import Tag from "@/components/common/tag/Tag";
import Toggle from "@/components/common/toggle/Toggle";
import Header from "@/layouts/Header";
import styles from "./UiPreview.module.scss";

// 단지 카드 확인용 샘플 (운영 DB에 단지가 없을 때)
const SAMPLE_APARTMENTS: ApartmentSummary[] = [
  { id: 1, name: "단지톡 래미안 퍼스티지", region: "서울 서초구", location: "서울특별시 서초구 반포동 20-43", totalUnit: 2444, buildingCount: 28, thumbnailFileUrl: null, isBookmarked: true },
  { id: 2, name: "예시 아파트", region: "경기 성남시", location: "경기도 성남시 분당구 정자동 1", totalUnit: 980, buildingCount: 12, thumbnailFileUrl: null, isBookmarked: false },
];

type TabValue = "info" | "community" | "facility" | "notice";
type SortValue = "latest" | "popular" | "comment";

const TAB_ITEMS: { value: TabValue; label: string }[] = [
  { value: "info", label: "정보" },
  { value: "community", label: "커뮤니티" },
  { value: "facility", label: "시설" },
  { value: "notice", label: "공지" },
];

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "latest", label: "최신순" },
  { value: "popular", label: "인기순" },
  { value: "comment", label: "댓글순" },
];

const CATEGORIES = ["전체", "자유", "질문", "정보", "모임"];

// 공통 컴포넌트 확인용 화면 (2단계). 실제 화면이 생기면 개발 환경에서만 노출하도록 정리
const UiPreview = () => {
  const [tab, setTab] = useState<TabValue>("info");
  const [keyword, setKeyword] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("전체");
  const [sort, setSort] = useState<SortValue | null>(null);
  const [saveId, setSaveId] = useState(true);
  const [alarm, setAlarm] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const emailError =
    email && !email.includes("@") ? "이메일 형식이 올바르지 않습니다." : undefined;

  return (
    <div className={styles["ui-preview"]}>
      <Header title="공통 컴포넌트" bordered />
      <Tabs items={TAB_ITEMS} value={tab} onChange={setTab} sticky aria-label="단지 정보" />

      <div className={styles["ui-preview__body"]}>
        <section className={styles["ui-preview__section"]}>
          <h2 className={styles["ui-preview__title"]}>SearchBox</h2>
          <SearchBox value={keyword} onChange={setKeyword} onClear={() => setKeyword("")} />
        </section>

        <section className={styles["ui-preview__section"]}>
          <h2 className={styles["ui-preview__title"]}>Button</h2>
          <Button>로그인</Button>
          <Button disabled>로그인 (비활성)</Button>
          <div className={styles["ui-preview__row"]}>
            <Button size="m" variant="secondary">보조</Button>
            <Button size="m" variant="outline">취소</Button>
            <Button size="m" variant="dark">진한</Button>
          </div>
        </section>

        <section className={styles["ui-preview__section"]}>
          <h2 className={styles["ui-preview__title"]}>InputField</h2>
          <InputField
            label="이메일"
            placeholder="이메일을 입력해 주세요"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            errorText={emailError}
            successText={email && !emailError ? "사용 가능한 이메일입니다." : undefined}
            rightSlot={
              <Button size="l" variant="secondary" fullWidth={false}>
                중복확인
              </Button>
            }
          />
          <InputField label="비밀번호" type="password" placeholder="비밀번호를 입력해 주세요" helperText="영문, 숫자 포함 8자 이상" />
          <InputField label="비활성" value="danji@talk.com" disabled readOnly />
        </section>

        <section className={styles["ui-preview__section"]}>
          <h2 className={styles["ui-preview__title"]}>Tag · Badge · Dropdown</h2>
          <div className={styles["ui-preview__scroll-row"]}>
            {CATEGORIES.map((name) => (
              <Tag key={name} selected={category === name} onClick={() => setCategory(name)}>
                {name}
              </Tag>
            ))}
          </div>
          <div className={styles["ui-preview__row"]}>
            <Badge>공지</Badge>
            <Badge tone="pink">질문</Badge>
            <Badge tone="green">정보</Badge>
            <Badge tone="gray">자유</Badge>
          </div>
          <Dropdown options={SORT_OPTIONS} value={sort} onChange={setSort} placeholder="정렬" aria-label="정렬" />
        </section>

        <section className={styles["ui-preview__section"]}>
          <h2 className={styles["ui-preview__title"]}>Checkbox · Toggle</h2>
          <div className={styles["ui-preview__row"]}>
            <Checkbox checked={saveId} onChange={setSaveId}>아이디 저장</Checkbox>
            <Toggle checked={alarm} onChange={setAlarm} aria-label="알림 받기" />
          </div>
        </section>

        <section className={styles["ui-preview__section"]}>
          <h2 className={styles["ui-preview__title"]}>ApartCard</h2>
          <ApartCardGrid>
            {SAMPLE_APARTMENTS.map((apartment) => (
              <ApartCard key={apartment.id} apartment={apartment} bookmarkable />
            ))}
            <ApartCardSkeleton />
          </ApartCardGrid>
        </section>

        <section className={styles["ui-preview__section"]}>
          <h2 className={styles["ui-preview__title"]}>Popup · BottomSheet</h2>
          <div className={styles["ui-preview__row"]}>
            <Button size="m" variant="outline" onClick={() => setPopupOpen(true)}>팝업 열기</Button>
            <Button size="m" variant="outline" onClick={() => setSheetOpen(true)}>바텀시트 열기</Button>
          </div>
        </section>
      </div>

      <Popup
        open={popupOpen}
        title="사용 가능한 이메일입니다"
        cancelText="취소"
        confirmText="사용하기"
        onConfirm={() => setPopupOpen(false)}
        onClose={() => setPopupOpen(false)}
      >
        입력하신 이메일로 가입을 진행할까요?
      </Popup>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="단지 채팅에 참여할까요?"
        footer={<Button onClick={() => setSheetOpen(false)}>참여하기</Button>}
      >
        <p className={styles["ui-preview__text"]}>
          단지 주민들과 실시간으로 대화할 수 있어요.
        </p>
      </BottomSheet>

      <Fab onClick={() => setPopupOpen(true)} aria-label="글쓰기" />
    </div>
  );
};

export default UiPreview;
