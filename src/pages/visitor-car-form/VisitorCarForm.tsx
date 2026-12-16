import dayjs from "dayjs";
import { useState } from "react";
import { useNavigate } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import InputField from "@/components/common/input-field/InputField";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import Tag from "@/components/common/tag/Tag";
import { useMyInfo } from "@/hooks/useMyInfo";
import { useCreateVisitorCar, VISIT_MAX_DAYS } from "@/hooks/useVisitorCar";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import { isPhoneNumber, isVisitorCarNumber, onlyDigits, VALIDATION_MESSAGE } from "@/utils/validators";
import { nextHalfHour, normalizeCarNumber, toDateTimeInput } from "@/utils/visitorCar";
import styles from "./VisitorCarForm.module.scss";

const PURPOSES = ["가족·지인 방문", "택배·배달", "공사·수리", "이사"];
const MEMO_MAX = 200;

/** 방문 시간 검증 (서버 VisitorCarService.validateVisitTime과 같은 규칙). 문제가 없으면 undefined */
const visitTimeError = (start: string, end: string) => {
  if (!start || !end) return "방문 시작·종료 일시를 입력해 주세요.";
  const s = dayjs(start);
  const e = dayjs(end);
  if (!s.isBefore(e)) return "방문 종료 일시는 시작 일시보다 늦어야 해요.";
  if (!e.isAfter(dayjs())) return "이미 지난 방문 일정은 등록할 수 없어요.";
  if (e.isAfter(s.add(VISIT_MAX_DAYS, "day"))) return `방문 기간은 최대 ${VISIT_MAX_DAYS}일까지 등록할 수 있어요.`;
  return undefined;
};

// Figma `방문차량 - 등록 진입`, `등록(입력후)`
const VisitorCarForm = () => {
  const navigate = useNavigate();
  const { data: me, isPending: mePending } = useMyInfo(true);
  const create = useCreateVisitorCar();

  const [carNumber, setCarNumber] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [phone, setPhone] = useState("");
  const [purpose, setPurpose] = useState("");
  const [start, setStart] = useState(() => toDateTimeInput(nextHalfHour()));
  const [end, setEnd] = useState(() => toDateTimeInput(nextHalfHour().add(2, "hour")));
  const [memo, setMemo] = useState("");
  const [error, setError] = useState<string | null>(null);

  const carError = carNumber && !isVisitorCarNumber(carNumber) ? VALIDATION_MESSAGE.VISITOR_CAR_NUMBER : undefined;
  const phoneError = phone && !isPhoneNumber(phone) ? VALIDATION_MESSAGE.PHONE : undefined;
  const timeError = visitTimeError(start, end);
  const valid = isVisitorCarNumber(carNumber) && !phoneError && !timeError;

  // 시작을 바꾸면 종료가 시작보다 앞서지 않게 같은 길이만큼 옮긴다
  const changeStart = (value: string) => {
    if (value && start && end) {
      const length = dayjs(end).diff(dayjs(start), "minute");
      if (!dayjs(value).isBefore(dayjs(end))) setEnd(toDateTimeInput(dayjs(value).add(Math.max(length, 60), "minute")));
    }
    setStart(value);
  };

  const submit = () => {
    if (!valid || me?.apartmentId == null) return;
    create.mutate(
      {
        apartmentId: me.apartmentId,
        carNumber: normalizeCarNumber(carNumber),
        visitorName: visitorName.trim() || undefined,
        phoneNumber: phone || undefined,
        purpose: purpose.trim() || undefined,
        visitStartAt: start,
        visitEndAt: end,
        memo: memo.trim() || undefined,
      },
      {
        onSuccess: (car) => navigate(`/visitor-car/${car.visitorCarId}`, { replace: true }),
        onError: (e) => setError(getErrorMessage(e)),
      }
    );
  };

  if (!mePending && me?.apartmentId == null) {
    return (
      <PageLayout header={<Header title="방문 차량 등록" />}>
        <div className={styles["visitor-car-form"]}>
          <ResultView
            tone="error"
            title="등록된 단지가 없어요"
            description="방문 차량은 내 단지를 등록한 입주민만 등록할 수 있어요."
          />
          <Button onClick={() => navigate("/apart-setting")}>단지 등록하기</Button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      header={<Header title="방문 차량 등록" />}
      footer={
        <BottomCta>
          <Button onClick={submit} disabled={!valid || mePending || create.isPending}>
            {create.isPending ? "등록하는 중…" : "등록하기"}
          </Button>
        </BottomCta>
      }
    >
      <div className={styles["visitor-car-form"]}>
        {me?.apartmentName && (
          <p className={styles["visitor-car-form__apartment"]}>
            <strong>{me.apartmentName}</strong>에 방문할 차량을 등록해요.
          </p>
        )}

        <InputField
          label="차량 번호"
          placeholder="예) 12가3456"
          value={carNumber}
          onChange={(e) => setCarNumber(e.target.value)}
          maxLength={12}
          errorText={carError}
          helperText={carError ? undefined : "띄어쓰기 없이 입력해 주세요."}
        />

        <div className={styles["visitor-car-form__period"]}>
          <InputField
            label="방문 시작"
            type="datetime-local"
            value={start}
            min={toDateTimeInput(dayjs())}
            onChange={(e) => changeStart(e.target.value)}
          />
          <InputField
            label="방문 종료"
            type="datetime-local"
            value={end}
            min={start}
            onChange={(e) => setEnd(e.target.value)}
          />
        </div>
        {timeError ? (
          <p className={styles["visitor-car-form__error"]} role="alert">
            {timeError}
          </p>
        ) : (
          <p className={styles["visitor-car-form__hint"]}>방문 기간은 최대 {VISIT_MAX_DAYS}일까지 등록할 수 있어요.</p>
        )}

        <InputField
          label="방문자 이름 (선택)"
          value={visitorName}
          onChange={(e) => setVisitorName(e.target.value)}
          maxLength={30}
          autoComplete="off"
        />
        <InputField
          label="방문자 연락처 (선택)"
          inputMode="numeric"
          placeholder="숫자만 입력"
          value={phone}
          onChange={(e) => setPhone(onlyDigits(e.target.value))}
          maxLength={11}
          errorText={phoneError}
        />

        <fieldset className={styles["visitor-car-form__fieldset"]}>
          <legend>방문 목적 (선택)</legend>
          <div className={styles["visitor-car-form__tags"]}>
            {PURPOSES.map((item) => (
              <Tag key={item} selected={purpose === item} onClick={() => setPurpose(purpose === item ? "" : item)}>
                {item}
              </Tag>
            ))}
          </div>
          <InputField
            aria-label="방문 목적 직접 입력"
            placeholder="직접 입력"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            maxLength={50}
          />
        </fieldset>

        <label className={styles["visitor-car-form__fieldset"]}>
          <span className={styles["visitor-car-form__label"]}>메모 (선택)</span>
          <textarea
            className={styles["visitor-car-form__textarea"]}
            value={memo}
            onChange={(e) => setMemo(e.target.value.slice(0, MEMO_MAX))}
            placeholder="관리사무소에 전할 내용을 적어 주세요."
          />
          <span className={styles["visitor-car-form__count"]}>
            {memo.length}/{MEMO_MAX}
          </span>
        </label>
      </div>

      <Popup open={error != null} title="등록하지 못했어요" onConfirm={() => setError(null)}>
        {error}
      </Popup>
    </PageLayout>
  );
};

export default VisitorCarForm;
