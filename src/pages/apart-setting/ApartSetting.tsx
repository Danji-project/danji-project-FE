import { useState } from "react";
import { IoAdd, IoClose } from "react-icons/io5";
import { useNavigate } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import InputField from "@/components/common/input-field/InputField";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import { useSaveMemberApartment } from "@/hooks/useMemberApartment";
import { carNumbersOf, useMyInfo, type MyInfo } from "@/hooks/useMyInfo";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import { VALIDATION_MESSAGE, isCarNumber, onlyDigits } from "@/utils/validators";
import ApartPicker from "./ApartPicker";
import styles from "./ApartSetting.module.scss";

export interface PickedApartment {
  id: number;
  name: string;
  location: string | null;
}

const MAX_CARS = 5;
const MAX_RESIDENTS = 20;

// Figma `단지수정 진입`, `등록정보없음`, `단지검색`, `선택완료`, `정보입력(차량추가등록)`, `정보입력 완료`.
// 단지가 있으면 수정, 없으면 등록
const ApartSetting = () => {
  const { data: me } = useMyInfo(true);
  if (!me) return <PageLayout header={<Header title="내 단지" />}>{null}</PageLayout>;
  return <ApartSettingFlow me={me} />;
};

type Step = "search" | "form" | "done";

const ApartSettingFlow = ({ me }: { me: MyInfo }) => {
  const navigate = useNavigate();
  const save = useSaveMemberApartment();
  const isEdit = me.memberApartmentId != null;

  const [step, setStep] = useState<Step>(me.apartmentId ? "form" : "search");
  const [apartment, setApartment] = useState<PickedApartment | null>(
    me.apartmentId ? { id: me.apartmentId, name: me.apartmentName ?? "", location: me.location } : null
  );
  const [building, setBuilding] = useState(me.building ?? "");
  const [unit, setUnit] = useState(me.unit ?? "");
  const [moveInDate, setMoveInDate] = useState(me.moveInDate ?? "");
  const [residents, setResidents] = useState(me.numberOfResidents?.toString() ?? "");
  const [cars, setCars] = useState<string[]>(carNumbersOf(me));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const title = isEdit ? "내 단지 수정" : "내 단지 등록";
  const residentsCount = Number(residents);
  const carsValid = cars.every((car) => car.trim() === "" || isCarNumber(car));
  const valid =
    apartment !== null &&
    building !== "" &&
    unit !== "" &&
    moveInDate !== "" &&
    residentsCount >= 1 &&
    residentsCount <= MAX_RESIDENTS &&
    carsValid;

  const submit = () => {
    if (!valid || !apartment) return;
    save.mutate(
      {
        memberApartmentId: me.memberApartmentId,
        request: {
          apartmentId: apartment.id,
          building,
          unit,
          moveInDate,
          numberOfResidents: residentsCount,
          carNumbers: cars.map((car) => car.replace(/\s/g, "")).filter(Boolean),
        },
      },
      { onSuccess: () => setStep("done"), onError: (e) => setErrorMessage(getErrorMessage(e)) }
    );
  };

  if (step === "done" && apartment) {
    return (
      <PageLayout
        header={<Header title={title} showBack={false} />}
        footer={
          <BottomCta>
            <div className={styles["apart-setting__done-actions"]}>
              <Button variant="outline" onClick={() => navigate("/my-page", { replace: true })}>
                마이페이지
              </Button>
              <Button onClick={() => navigate(`/apart-info/${apartment.id}`, { replace: true })}>
                단지 보러 가기
              </Button>
            </div>
          </BottomCta>
        }
      >
        <ResultView
          title={isEdit ? "내 단지 정보를 수정했어요" : "내 단지를 등록했어요"}
          description={`${apartment.name} ${building}동 ${unit}호`}
        />
      </PageLayout>
    );
  }

  if (step === "search") {
    return (
      <PageLayout
        header={
          <Header
            title="단지 검색"
            onBack={() => (apartment ? setStep("form") : navigate(-1))}
          />
        }
      >
        <ApartPicker
          onPick={(picked) => {
            setApartment(picked);
            setStep("form");
          }}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      header={<Header title={title} />}
      footer={
        <BottomCta>
          <Button onClick={submit} disabled={!valid || save.isPending}>
            {isEdit ? "수정하기" : "등록하기"}
          </Button>
        </BottomCta>
      }
    >
      <div className={styles["apart-setting"]}>
        <section className={styles["apart-setting__selected"]} aria-label="선택한 단지">
          <div>
            <strong>{apartment?.name}</strong>
            {apartment?.location && <span>{apartment.location}</span>}
          </div>
          <Button size="m" variant="outline" fullWidth={false} onClick={() => setStep("search")}>
            단지 변경
          </Button>
        </section>

        <div className={styles["apart-setting__row"]}>
          <InputField
            label="동"
            value={building}
            onChange={(e) => setBuilding(onlyDigits(e.target.value))}
            inputMode="numeric"
            maxLength={4}
            placeholder="101"
          />
          <InputField
            label="호수"
            value={unit}
            onChange={(e) => setUnit(onlyDigits(e.target.value))}
            inputMode="numeric"
            maxLength={5}
            placeholder="1203"
          />
        </div>

        <InputField
          label="입주일"
          type="date"
          value={moveInDate}
          onChange={(e) => setMoveInDate(e.target.value)}
        />
        <InputField
          label="세대원 수"
          value={residents}
          onChange={(e) => setResidents(onlyDigits(e.target.value))}
          inputMode="numeric"
          maxLength={2}
          placeholder="본인 포함"
          errorText={
            residents && (residentsCount < 1 || residentsCount > MAX_RESIDENTS)
              ? `1~${MAX_RESIDENTS}명으로 입력해 주세요.`
              : undefined
          }
        />

        <fieldset className={styles["apart-setting__cars"]}>
          <legend>차량 번호 (선택)</legend>
          {cars.map((car, index) => (
            <InputField
              key={index}
              aria-label={`차량 번호 ${index + 1}`}
              value={car}
              onChange={(e) =>
                setCars((prev) => prev.map((item, i) => (i === index ? e.target.value : item)))
              }
              maxLength={10}
              placeholder="12가3456"
              errorText={car.trim() && !isCarNumber(car) ? VALIDATION_MESSAGE.CAR_NUMBER : undefined}
              rightSlot={
                <button
                  type="button"
                  className={styles["apart-setting__car-remove"]}
                  onClick={() => setCars((prev) => prev.filter((_, i) => i !== index))}
                  aria-label={`차량 번호 ${index + 1} 삭제`}
                >
                  <IoClose />
                </button>
              }
            />
          ))}
          {cars.length < MAX_CARS && (
            <button
              type="button"
              className={styles["apart-setting__car-add"]}
              onClick={() => setCars((prev) => [...prev, ""])}
            >
              <IoAdd aria-hidden="true" />
              차량 추가
            </button>
          )}
        </fieldset>
      </div>

      <Popup
        open={errorMessage !== null}
        title={isEdit ? "단지 정보를 수정하지 못했어요" : "단지를 등록하지 못했어요"}
        onConfirm={() => setErrorMessage(null)}
      >
        {errorMessage}
      </Popup>
    </PageLayout>
  );
};

export default ApartSetting;
