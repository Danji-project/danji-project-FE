import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import Button from "@/components/common/button/Button";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import ReservationSummary, { type SummaryRow } from "@/components/facility/ReservationSummary";
import { useFacilityDetail } from "@/hooks/useFacility";
import {
  RESERVATION_MAX_DAYS_AHEAD,
  useCreateReservation,
  useFacilityAvailability,
  type Reservation,
} from "@/hooks/useFacilityReservation";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import { facilityDetailPath, formatFee, formatMinutes } from "@/utils/facility";
import {
  formatReservationDate,
  nextSlotRange,
  rangeTimes,
  reservedSeatsIn,
  upcomingDates,
  type SlotRange,
} from "@/utils/reservation";
import DateStrip from "./DateStrip";
import SeatPicker from "./SeatPicker";
import SlotPicker from "./SlotPicker";
import styles from "./FacilityReserve.module.scss";

type Step = "schedule" | "confirm" | "done";

// Figma `시설 예약 진입` → `일자 선택` → `예약내용 확인` → `예약 완료`
const FacilityReserve = () => {
  const params = useParams();
  const apartmentId = Number(params.apartmentId);
  const facilityId = Number(params.facilityId);
  const navigate = useNavigate();

  // 날짜 목록은 화면을 연 날 기준 (오늘 ~ 30일 뒤)
  const [dates] = useState(() => upcomingDates(RESERVATION_MAX_DAYS_AHEAD));
  const [step, setStep] = useState<Step>("schedule");
  const [date, setDate] = useState(dates[0]);
  const [range, setRange] = useState<SlotRange | null>(null);
  const [seat, setSeat] = useState<number | null>(null);
  const [reserved, setReserved] = useState<Reservation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const facilityQuery = useFacilityDetail(facilityId);
  const availabilityQuery = useFacilityAvailability(facilityId, date);
  const create = useCreateReservation(facilityId);

  const facility = facilityQuery.data;
  const availability = availabilityQuery.data;
  const slots = availability?.slots ?? [];
  const seatCount = availability?.seatCount ?? null;
  const takenSeats = range ? reservedSeatsIn(slots, range) : new Set<number>();
  const ready = range != null && (!seatCount || (seat != null && !takenSeats.has(seat)));

  const changeDate = (next: string) => {
    setDate(next);
    setRange(null);
    setSeat(null);
  };

  const selectSlot = (index: number) => {
    if (!availability) return;
    const next = nextSlotRange(
      range,
      index,
      slots,
      availability.reservationUnitMinutes,
      availability.maxReservationMinutes,
      seatCount
    );
    setRange(next);
    // 새 범위에서 이미 예약된 좌석이면 다시 고르게 한다
    if (!next || (seat != null && reservedSeatsIn(slots, next).has(seat))) setSeat(null);
  };

  const summaryRows = (): SummaryRow[] => {
    if (!facility || !range || !availability) return [];
    const { startTime, endTime } = rangeTimes(slots, range);
    const minutes = (range.end - range.start + 1) * availability.reservationUnitMinutes;
    return [
      ["시설", facility.name],
      ["날짜", formatReservationDate(date)],
      ["시간", `${startTime} ~ ${endTime} (${formatMinutes(minutes)})`],
      ...(seat != null ? ([["좌석", `${seat}번`]] as SummaryRow[]) : []),
      ["이용 요금", formatFee(facility.fee)],
    ];
  };

  const submit = () => {
    if (!range) return;
    create.mutate(
      { date, ...rangeTimes(slots, range), ...(seat != null && { seatNumber: seat }) },
      {
        onSuccess: (reservation) => {
          setReserved(reservation);
          setStep("done");
        },
        onError: (e) => {
          // 그사이 다른 사람이 예약했으면 현황을 다시 받아 고르게 한다
          if (getErrorStatus(e) === 409) {
            setRange(null);
            setSeat(null);
            setStep("schedule");
          }
          setError(getErrorMessage(e));
        },
      }
    );
  };

  const back = () => {
    if (step === "confirm") setStep("schedule");
    else navigate(-1);
  };

  const renderSchedule = () => {
    if (!availability) {
      if (availabilityQuery.isError) {
        return (
          <ResultView
            tone="error"
            title="예약 현황을 불러오지 못했어요"
            description={getErrorMessage(availabilityQuery.error)}
          />
        );
      }
      return <p className={styles["facility-reserve__status"]}>불러오는 중…</p>;
    }
    const hasOpenSlot = slots.some((slot) => slot.available);
    return (
      <>
        <section className={styles["facility-reserve__section"]}>
          <div className={styles["facility-reserve__heading"]}>
            <h3>시간</h3>
            <p>
              {formatMinutes(availability.reservationUnitMinutes)} 단위, 최대{" "}
              {formatMinutes(availability.maxReservationMinutes)}
            </p>
          </div>
          {hasOpenSlot ? (
            <SlotPicker slots={slots} range={range} hasSeats={!!seatCount} onSelect={selectSlot} />
          ) : (
            <p className={styles["facility-reserve__empty"]}>이 날은 예약할 수 있는 시간이 없어요.</p>
          )}
          {range && range.start === range.end && availability.maxReservationMinutes > availability.reservationUnitMinutes && (
            <p className={styles["facility-reserve__hint"]}>끝나는 시간대를 누르면 이어서 예약할 수 있어요.</p>
          )}
        </section>

        {seatCount != null && range && (
          <section className={styles["facility-reserve__section"]}>
            <div className={styles["facility-reserve__heading"]}>
              <h3>좌석</h3>
              <p>{seatCount - takenSeats.size}석 선택 가능</p>
            </div>
            <SeatPicker seatCount={seatCount} reserved={takenSeats} value={seat} onChange={setSeat} />
          </section>
        )}
      </>
    );
  };

  const renderBody = () => {
    if (facilityQuery.isPending) return <p className={styles["facility-reserve__status"]}>불러오는 중…</p>;
    if (!facility) {
      return (
        <ResultView
          tone="error"
          title="시설 정보를 불러오지 못했어요"
          description={getErrorMessage(facilityQuery.error)}
        />
      );
    }
    if (!facility.reservable) {
      return <ResultView tone="error" title="예약할 수 없는 시설이에요" description="예약 없이 이용하는 시설이에요." />;
    }

    if (step === "done" && reserved) {
      return (
        <div className={styles["facility-reserve"]}>
          <ResultView title="예약이 완료됐어요" description="이용 시작 전까지 예약 내역에서 취소할 수 있어요." />
          <ReservationSummary rows={summaryRows()} />
        </div>
      );
    }

    if (step === "confirm") {
      return (
        <div className={styles["facility-reserve"]}>
          <h2 className={styles["facility-reserve__title"]}>예약 내용을 확인해 주세요</h2>
          <ReservationSummary rows={summaryRows()} />
          <p className={styles["facility-reserve__hint"]}>이용 시작 전까지 예약 내역에서 취소할 수 있어요.</p>
        </div>
      );
    }

    return (
      <div className={styles["facility-reserve"]}>
        <section className={styles["facility-reserve__section"]}>
          <div className={styles["facility-reserve__heading"]}>
            <h3>날짜</h3>
            <p>{formatReservationDate(date)}</p>
          </div>
          <DateStrip dates={dates} value={date} onChange={changeDate} />
        </section>
        {renderSchedule()}
      </div>
    );
  };

  const renderFooter = () => {
    if (!facility?.reservable) return undefined;
    if (step === "done") {
      return (
        <BottomCta>
          <div className={styles["facility-reserve__actions"]}>
            <Button variant="outline" onClick={() => navigate("/my-reservations")}>
              예약 내역
            </Button>
            <Button onClick={() => navigate(facilityDetailPath(apartmentId, facilityId), { replace: true })}>
              확인
            </Button>
          </div>
        </BottomCta>
      );
    }
    if (step === "confirm") {
      return (
        <BottomCta>
          <Button onClick={submit} disabled={create.isPending}>
            {create.isPending ? "예약하는 중…" : "예약하기"}
          </Button>
        </BottomCta>
      );
    }
    return (
      <BottomCta>
        <Button onClick={() => setStep("confirm")} disabled={!ready}>
          다음
        </Button>
      </BottomCta>
    );
  };

  return (
    <PageLayout
      header={
        <Header
          title={facility ? `${facility.name} 예약` : "시설 예약"}
          showBack={step !== "done"}
          onBack={back}
        />
      }
      footer={renderFooter()}
    >
      {renderBody()}
      <Popup open={error != null} title="예약하지 못했어요" onConfirm={() => setError(null)}>
        {error}
      </Popup>
    </PageLayout>
  );
};

export default FacilityReserve;
